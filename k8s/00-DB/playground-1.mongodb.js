/* global use */
// ============================================================================
// MongoDB Playground - ConectaMa
// Colecciones:
//   - S01CHAT              : chats simples de 2 personas con mensajes embebidos
//   - S01MEDIA_ATTACHMENT  : archivos multimedia (imagen/video/audio/documento)
//
// Alineacion con PostgreSQL:
//   - Los participantes del chat son UUID de public."S02USER".uiduser.
//   - requestId es el UUID de public."S04REQUEST".uidrequest.
//   - mediaIds y messages[].attachments referencian S01MEDIA_ATTACHMENT.mediaId.
//
// Retencion:
//   - Un chat se elimina 30 dias despues del ULTIMO mensaje, o 90 dias
//     despues del PRIMER mensaje, lo que ocurra primero.
//   - purgeAt guarda esa fecha efectiva y el indice TTL la usa para borrar.
//   - AL enviar un mensaje la app debe recalcular purgeAt:
//       purgeAt = min(now + 30 dias, startedAt + 90 dias)
// ============================================================================

use("conectama");

const UUID_PATTERN = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
const MEDIA_KINDS = ["IMAGE", "VIDEO", "AUDIO", "DOCUMENT", "OTHER"];

// ----------------------------------------------------------------------------
// 1) S01CHAT
// ----------------------------------------------------------------------------
if (!db.getCollectionNames().includes("S01CHAT")) {
  db.createCollection("S01CHAT", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "chatId",
          "participants",
          "startedAt",
          "lastMessageAt",
          "purgeAt",
          "messageCount",
          "messages"
        ],
        properties: {
          chatId: {
            bsonType: "string",
            pattern: UUID_PATTERN.source,
            description: "UUID del chat (public.uuid-ossp)."
          },
          participants: {
            bsonType: "array",
            minItems: 2,
            maxItems: 2,
            items: {
              bsonType: "string",
              pattern: UUID_PATTERN.source,
              description: "UUID de public.\"S02USER\".uiduser."
            },
            description: "Exactamente 2 usuarios; los extremos deben ser diferentes."
          },
          startedAt: {
            bsonType: "date",
            description: "Fecha del primer mensaje; inicia la ventana maxima de 90 dias."
          },
          lastMessageAt: {
            bsonType: "date",
            description: "Fecha del ultimo mensaje; inicia la ventana de 30 dias."
          },
          purgeAt: {
            bsonType: "date",
            description: "Fecha efectiva de expiracion: min(lastMessageAt + 30d, startedAt + 90d)."
          },
          messageCount: {
            bsonType: "int",
            minimum: 0,
            description: "Cantidad de mensajes embebidos."
          },
          requestId: {
            bsonType: ["string", "null"],
            pattern: UUID_PATTERN.source,
            description: "UUID opcional de public.\"S04REQUEST\".uidrequest que origino el chat."
          },
          mediaIds: {
            bsonType: "array",
            maxItems: 100,
            items: {
              bsonType: "string",
              pattern: UUID_PATTERN.source,
              description: "mediaId de S01MEDIA_ATTACHMENT usado en este chat."
            },
            description: "Referencia agregada a la collection de media; se actualiza al enviar mensajes con archivos."
          },
          closed: {
            bsonType: "bool",
            description: "Indica si el chat fue cerrado manualmente."
          },
          messages: {
            bsonType: "array",
            description: "Mensajes del chat, embebidos para simplificar un chat de 2 personas.",
            items: {
              bsonType: "object",
              required: ["messageId", "senderId", "body", "sentAt", "kind"],
              properties: {
                messageId: {
                  bsonType: "string",
                  pattern: UUID_PATTERN.source
                },
                senderId: {
                  bsonType: "string",
                  pattern: UUID_PATTERN.source,
                  description: "Debe ser uno de participants[]."
                },
                body: {
                  bsonType: "string",
                  maxLength: 4000,
                  description: "Texto del mensaje o descripcion del archivo."
                },
                kind: {
                  enum: ["TEXT", "MEDIA", "SYSTEM"],
                  description: "Tipo de mensaje."
                },
                attachments: {
                  bsonType: "array",
                  maxItems: 10,
                  items: {
                    bsonType: "string",
                    pattern: UUID_PATTERN.source,
                    description: "mediaId de public.\"S01MEDIA_ATTACHMENT\".mediaId."
                  }
                },
                sentAt: {
                  bsonType: "date"
                },
                editedAt: {
                  bsonType: ["date", "null"]
                }
              }
            }
          }
        }
      },
      $expr: {
        $and: [
          // participants[0] != participants[1]
          {
            $ne: [
              { $arrayElemAt: ["$participants", 0] },
              { $arrayElemAt: ["$participants", 1] }
            ]
          },
          // purgeAt siempre debe ser <= startedAt + 90 dias
          // Expresado en ms: 90 * 24 * 60 * 60 * 1000 = 7776000000
          {
            $lte: [
              "$purgeAt",
              { $add: ["$startedAt", 7776000000] }
            ]
          },
          // purgeAt siempre debe ser <= lastMessageAt + 30 dias (2592000000 ms)
          {
            $lte: [
              "$purgeAt",
              { $add: ["$lastMessageAt", 2592000000] }
            ]
          }
        ]
      }
    },
    validationLevel: "strict",
    validationAction: "error"
  });
}

// Indices S01CHAT
db.getCollection("S01CHAT").createIndex({ chatId: 1 }, { unique: true, name: "uq_chat_id" });
db.getCollection("S01CHAT").createIndex({ participants: 1, lastMessageAt: -1 }, { name: "idx_chat_participants_last_message" });
db.getCollection("S01CHAT").createIndex({ startedAt: 1 }, { name: "idx_chat_started_at" });
db.getCollection("S01CHAT").createIndex(
  { requestId: 1, lastMessageAt: -1 },
  { partialFilterExpression: { requestId: { $type: "string" } }, name: "idx_chat_request" }
);
db.getCollection("S01CHAT").createIndex({ mediaIds: 1 }, { sparse: true, name: "idx_chat_media_ids" });
db.getCollection("S01CHAT").createIndex({ "messages.messageId": 1 }, { unique: true, sparse: true, name: "uq_chat_message_id" });

// TTL: borra el chat cuando purgeAt <= ahora
// purgeAt se recalcula en cada mensaje como min(lastMessageAt + 30d, startedAt + 90d).
db.getCollection("S01CHAT").createIndex(
  { purgeAt: 1 },
  { expireAfterSeconds: 0, name: "ttl_chat_purge_at" }
);

// ----------------------------------------------------------------------------
// 2) S01MEDIA_ATTACHMENT
// ----------------------------------------------------------------------------
if (!db.getCollectionNames().includes("S01MEDIA_ATTACHMENT")) {
  db.createCollection("S01MEDIA_ATTACHMENT", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "mediaId",
          "path",
          "kind",
          "mimeType",
          "sizeBytes",
          "uploaderUserId",
          "createdAt",
          "updatedAt"
        ],
        properties: {
          mediaId: {
            bsonType: "string",
            pattern: UUID_PATTERN.source,
            description: "UUID del archivo; referenciado desde S01CHAT.messages[].attachments."
          },
          path: {
            bsonType: "string",
            minLength: 1,
            maxLength: 2048,
            description: "Ruta/URL/object-key para direccionar el archivo (imagen, video, audio, etc.)."
          },
          storageProvider: {
            enum: ["LOCAL", "S3", "GCS", "FIREBASE", "OTHER"],
            description: "Donde está almacenado el archivo."
          },
          kind: {
            enum: MEDIA_KINDS,
            description: "Categoria del archivo."
          },
          mimeType: {
            bsonType: "string",
            minLength: 1,
            maxLength: 127,
            description: "MIME type, por ejemplo image/jpeg, video/mp4, audio/mpeg."
          },
          sizeBytes: {
            bsonType: ["int", "long"],
            minimum: 0,
            description: "Tamano del archivo en bytes."
          },
          fileName: {
            bsonType: "string",
            maxLength: 255,
            description: "Nombre original del archivo."
          },
          caption: {
            bsonType: "string",
            maxLength: 1000,
            description: "Texto editable para mostrar la media en el feed."
          },
          uploaderUserId: {
            bsonType: "string",
            pattern: UUID_PATTERN.source,
            description: "UUID de public.\"S02USER\".uiduser."
          },
          requestId: {
            bsonType: ["string", "null"],
            pattern: UUID_PATTERN.source,
            description: "UUID de public.\"S04REQUEST\".uidrequest; permite mostrar la media como publicacion del feed."
          },
          chatId: {
            bsonType: ["string", "null"],
            pattern: UUID_PATTERN.source,
            description: "UUID de S01CHAT.chatId si la media se envio dentro de un chat."
          },
          messageId: {
            bsonType: ["string", "null"],
            pattern: UUID_PATTERN.source,
            description: "UUID del mensaje dentro de S01CHAT.messages[].messageId."
          },
          visibility: {
            enum: ["PUBLIC", "REQUEST", "PRIVATE"],
            description: "PUBLIC=feed general, REQUEST=solo la solicitud, PRIVATE=chat."
          },
          editable: {
            bsonType: "bool",
            description: "Indica si caption/path pueden ser editados por el uploader."
          },
          deleted: {
            bsonType: "bool",
            description: "Borrado logico; evita romper referencias desde chats antiguos."
          },
          createdAt: {
            bsonType: "date"
          },
          updatedAt: {
            bsonType: ["date", "null"]
          }
        }
      }
    },
    validationLevel: "strict",
    validationAction: "error"
  });
}

// Indices S01MEDIA_ATTACHMENT
db.getCollection("S01MEDIA_ATTACHMENT").createIndex({ mediaId: 1 }, { unique: true, name: "uq_media_id" });
db.getCollection("S01MEDIA_ATTACHMENT").createIndex(
  { requestId: 1, createdAt: -1 },
  { partialFilterExpression: { requestId: { $type: "string" } }, name: "idx_media_request_feed" }
);
db.getCollection("S01MEDIA_ATTACHMENT").createIndex({ uploaderUserId: 1, createdAt: -1 }, { name: "idx_media_uploader" });
db.getCollection("S01MEDIA_ATTACHMENT").createIndex(
  { chatId: 1, messageId: 1 },
  { partialFilterExpression: { chatId: { $type: "string" } }, name: "idx_media_chat_message" }
);
db.getCollection("S01MEDIA_ATTACHMENT").createIndex({ path: 1 }, { name: "idx_media_path" });

// ----------------------------------------------------------------------------
// 3) Ejemplos de uso (descomentar para probar)
// ----------------------------------------------------------------------------
// const now = new Date();
// const userA = "11111111-1111-4111-8111-111111111111";
// const userB = "22222222-2222-4222-8222-222222222222";
// const requestId = "33333333-3333-4333-8333-333333333333";
// const mediaId = "44444444-4444-4444-8444-444444444444";
// const chatId = "55555555-5555-4555-8555-555555555555";
// const messageId = "66666666-6666-4666-8666-666666666666";
//
// db.getCollection("S01MEDIA_ATTACHMENT").insertOne({
//   mediaId, path: "media/requests/33333333/foto.jpg", kind: "IMAGE",
//   mimeType: "image/jpeg", sizeBytes: 123456, fileName: "foto.jpg",
//   caption: "Avance de la instalacion", uploaderUserId: userA,
//   requestId, chatId: null, messageId: null, visibility: "REQUEST",
//   editable: true, deleted: false, createdAt: now, updatedAt: null
// });
//
// db.getCollection("S01CHAT").insertOne({
//   chatId, participants: [userA, userB], startedAt: now, lastMessageAt: now,
//   purgeAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
//   messageCount: 1, requestId, mediaIds: [mediaId], closed: false,
//   messages: [{
//     messageId, senderId: userA, body: "Te adjunto la foto",
//     kind: "MEDIA", attachments: [mediaId], sentAt: now, editedAt: null
//   }]
// });
//
// Feed dinamico por request (PostgreSQL S04REQUEST.uidrequest):
// db.getCollection("S01MEDIA_ATTACHMENT").find({
//   requestId, deleted: false, visibility: { $in: ["PUBLIC", "REQUEST"] }
// }).sort({ createdAt: -1 });
