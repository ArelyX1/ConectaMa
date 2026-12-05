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
| `components/BottomNavigation.tsx` | Barra inferior de 5 pestañas con indicador deslizante. |
| `components/ActivityCards.tsx` | Tarjetas de solicitud activa y finalizada. |
| `screens/WelcomeScreen.tsx` | Pantalla de bienvenida. |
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
| `screens/ChatsPlaceholderScreen.tsx` | Placeholder de Chats (sin diseño todavía). |
| `MainTabsPreview.tsx` | Vista previa que cambia entre las 5 pestañas. |
| `FrontNewApp.tsx` | Vista previa que navega entre onboarding y pantallas principales. |
| `index.ts` | Exportaciones públicas. |

## Cómo verlo

`FrontNewApp` carga las fuentes y permite recorrer:

- Bienvenida → **Iniciar Sesión** → Login → **pantallas principales**.
- Bienvenida → **Crear Cuenta** → Onboarding.
- Onboarding → **Siguiente** → Mi Actividad → Solicitudes → Descubrir → Match y chat → Login.
- Onboarding → **Omitir** → Login.

Dentro de las pantallas principales, `MainTabsPreview` cambia entre Inicio,
Descubrir, Actividad, Chats (placeholder) y Perfil mediante la barra inferior.
Home abre Descubrir al tocar “Mami Match”.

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
- La pestaña **Chats** no tiene diseño todavía: `ChatsPlaceholderScreen`
  solo mantiene viva la navegación y puede reemplazarse cuando llegue.
- Los archivos son `.tsx` porque contienen JSX. TypeScript no permite JSX
  dentro de `.ts` (por eso no se usaron `.ts`).
