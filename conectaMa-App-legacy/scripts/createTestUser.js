/**
 * Crea (o reutiliza) una cuenta de prueba en Firebase Auth + Firestore.
 *
 * Uso:
 *   node scripts/createTestUser.js
 *   node scripts/createTestUser.js correo@x.com MiPassword123
 *
 * Luego inicia sesión en la app con esas credenciales.
 */
const { initializeApp } = require('firebase/app');
const {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} = require('firebase/auth');
const {
  getFirestore,
  doc,
  setDoc,
  getDoc,
} = require('firebase/firestore');

const firebaseConfig = {
  apiKey: 'AIzaSyBhNKEw_KuHlsYVDJ53Q0fqhNJdQdzM2W0',
  authDomain: 'conectama-77417.firebaseapp.com',
  databaseURL: 'https://conectama-77417-default-rtdb.firebaseio.com',
  projectId: 'conectama-77417',
  storageBucket: 'conectama-77417.firebasestorage.app',
  messagingSenderId: '819091078658',
  appId: '1:819091078658:web:833a227b5dcdeb16a4711b',
  measurementId: 'G-34WYZ5YXCG',
};

const email = process.argv[2] || 'prueba@conectama.app';
const password = process.argv[3] || 'Prueba123';

const DEMO_DATA = {
  nombres: 'Usuario',
  apellidos: 'Prueba',
  correo: email,
  email,
  direccion: 'Av. Demo 123',
  pais: 'Peru',
  ciudad: 'Arequipa',
  dispositivos: [],
  dispositivo: '',
  profileImage: '',
  ubicacion: '',
  distancia: 20,
  serviciosAnfitrion: [],
  serviciosColaborador: [],
  valoracionAnfitrion: '',
  valoracionColaborador: '',
  enServicio: false,
  nroValoracionesAnfitrion: 0,
  nroValoracionesColaborador: 0,
  cantidadValoracionesAnfitrion: 0,
  cantidadValoracionesColaborador: 0,
  promedioValoracionAnfitrion: 0,
  promedioValoracionColaborador: 0,
};

async function main() {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  let user;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    user = cred.user;
    console.log('Cuenta creada en Auth:', user.uid);
  } catch (err) {
    if (err.code === 'auth/email-already-in-use') {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      user = cred.user;
      console.log('La cuenta ya existía, sesión iniciada:', user.uid);
    } else {
      throw err;
    }
  }

  const userRef = doc(db, 'Users', user.uid);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    console.log('El documento Users/' + user.uid + ' ya existe, no se sobrescribe.');
  } else {
    await setDoc(userRef, DEMO_DATA);
    console.log('Documento creado: Users/' + user.uid);
  }

  console.log('\nCredenciales de prueba:');
  console.log('  Correo:    ', email);
  console.log('  Contraseña:', password);
  console.log('  UID:       ', user.uid);
  process.exit(0);
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
