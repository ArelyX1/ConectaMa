# frontnew

Pantallas nuevas de ConectaMa (Bienvenida, Iniciar Sesión, Onboarding y
pantallas principales) basadas en los exports de Figma de 403 x 844 y
402 x 874.

> Esta carpeta es independiente. No modifica ni reemplaza las pantallas
> existentes de `src/`, ni la navegación de `App.js`.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `theme.ts` | Colores, tamaños de lienzo, fuentes y degradados. |
| `useFrontNewFonts.ts` | Carga Montserrat y Nunito con `expo-font`. |
| `components/GradientBackground.tsx` | Degradado `#43A79B → #8491DB`. |
| `components/DesignCanvas.tsx` | Escala el lienzo de diseño a la pantalla. |
| `components/PrimaryButton.tsx` | Botón blanco de 283 x 56. |
| `components/TopBar.tsx` | Barra superior teal oscura con menú y notificaciones. |
| `components/BottomNavigation.tsx` | Barra inferior de 5 pestañas con icono activo relleno. |
| `components/ActivityCards.tsx` | Tarjetas de solicitud activa y finalizada. |
| `components/ChatRow.tsx` | Fila de la lista de chats y tipos de conversación. |
| `screens/WelcomeScreen.tsx` | Pantalla de bienvenida. |
| `screens/RegisterScreen.tsx` | Registro en 7 pasos con verificación de identidad. |
| `screens/LoginScreen.tsx` | Login con validación y placeholders sociales. |
| `screens/OnboardingScreen.tsx` | Onboarding con barra de progreso. |
| `screens/ActivityOnboardingScreen.tsx` | Onboarding “Mi Actividad”. |
| `screens/RequestsOnboardingScreen.tsx` | Onboarding “Solicitudes”. |
| `screens/DiscoverOnboardingScreen.tsx` | Onboarding “Descubrir”. |
| `screens/MatchChatOnboardingScreen.tsx` | Onboarding “Match y chat”. |
| `screens/HomeScreen.tsx` | Home con saludo, Mami Match y Alerta Mami. |
| `screens/ActivityScreen.tsx` | Mis Solicitudes con Todas / Activas / Finalizadas. |
| `screens/DiscoverScreen.tsx` | Detalle de Mami Match. |
| `screens/ProfileScreen.tsx` | Mi Perfil con estadísticas, bio y configuración. |
| `screens/RequestFormScreen.tsx` | Flujo de nueva solicitud en 5 pasos. |
| `screens/ChatsScreen.tsx` | Chats recibidos e iniciados con pestañas. |
| `screens/ChatDetailScreen.tsx` | Conversación individual (variantes solicitud y postulación). |
| `MainTabsPreview.tsx` | Vista previa que cambia entre las 5 pestañas. |
| `FrontNewApp.tsx` | Vista previa que navega entre onboarding y pantallas principales. |
| `index.ts` | Exportaciones públicas. |

## Cómo verlo

`FrontNewApp` carga las fuentes y permite recorrer:

- Bienvenida → **Iniciar Sesión** → Login → **pantallas principales**.
- Bienvenida → **Crear Cuenta** → Registro (7 pasos) → Onboarding.
- Onboarding → **Siguiente** → Mi Actividad → Solicitudes → Descubrir → Match y chat → **pantallas principales**.
- Onboarding → **Omitir** → **pantallas principales**.

Dentro de las pantallas principales, `MainTabsPreview` cambia entre Inicio,
Descubrir, Actividad, Chats y Perfil mediante la barra inferior. Home abre
Descubrir al tocar “Mami Match”. En Chats se puede alternar entre
**Mis solicitudes** y **Mis postulaciones**, y tocar una fila abre la
conversación correspondiente; la flecha de la cabecera vuelve a la lista.

En Home, la tarjeta **Alerta Mami** abre el flujo de nueva solicitud:
Tipo de Servicio → Descripción → Presupuesto y horario → Ubicación →
Solicitud publicada. Al final, “Ver mi solicitud” lleva a Actividad y
“Volver al Inicio” regresa a Home.

La forma más segura, sin tocar `App.js` ni la navegación, es cambiar
temporalmente el `main` de `conectaMa-App/package.json`:

```json
"main": "frontnew/preview-entry.js"
```

Luego:

```powershell
cd D:\EstudiosMarcelo\Proyectos\ConectaMa\conectaMa-App
npx expo start -c
```

Al terminar la revisión, devuelve el valor original:

```json
"main": "expo/AppEntry.js"
```

`preview-entry.js` solo registra `FrontNewApp`; no importa Firebase ni el
resto de la app, así que la vista previa funciona sin iniciar sesión.

## Integración

Las pantallas aceptan callbacks opcionales, así que no dependen de Firebase
ni de React Navigation:

```tsx
<WelcomeScreen
  onLogin={() => navigation.navigate('Login')}
  onCreateAccount={() => navigation.navigate('Register')}
/>
```

```tsx
<LoginScreen onLogin={(email, password) => loginUser(email, password)} />
```

```tsx
<OnboardingScreen progress={0.25} onNext={next} onSkip={skip} />
```

## Notas

- El onboarding usa un lienzo fijo de **403 x 844**; las pantallas
  principales usan **402 x 874** (`MAIN_DESIGN`). `DesignCanvas` escala y
  centra el lienzo proporcionalmente.
- Cada onboarding usa su degradado: teal → violeta, índigo → orquídea,
  orquídea → azul y azul → teal (`GRADIENTS` en `theme.ts`).
- Los textos se corrigieron en ortografía: `Siguente` → **Siguiente**,
  además de tildes en “Términos”, “Política”, “Contraseña”, etc.
- Los tres círculos sociales usan iconos de Ionicons como placeholder.
- Login valida correo y contraseña **antes** de llamar a Firebase y muestra
  el error en pantalla.
- Chats tiene dos variantes visuales: **solicitud** (teal) y **postulación**
  (violeta). Ambas comparten la misma conversación de ejemplo.
- El registro tiene 7 pasos: nombres y apellidos, ubicación, tipo de documento
  (DNI/Pasaporte), foto del documento, selfie, correo y contraseña, y nombre
  de usuario. Los selectores de país/ciudad y las fotos son simulados con
  `Alert`; “Tomar Fotografía” avanza al paso siguiente.
- El flujo de solicitud avanza con la barra de progreso menta y comparte el
  encabezado “Cuéntanos qué necesitas ♡”. “Siguente” se corrigió a
  **Siguiente** y “Niñeria” a **Niñería**.
- Los archivos son `.tsx` porque contienen JSX. TypeScript no permite JSX
  dentro de `.ts` (por eso no se usaron `.ts`).
