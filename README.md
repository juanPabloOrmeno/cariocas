# Cariocas

Anotador local para Android 8 o posterior. Abre la carpeta en Android Studio con el SDK 36 y JDK 17 o 21. Ejecuta `./gradlew assembleDebug` para generar `app/build/outputs/apk/debug/app-debug.apk`.

La actividad carga HTML, CSS y JavaScript incluidos en el APK mediante Android WebView. No requiere acceso a Internet. La partida se guarda en localStorage. Borrar los datos de la aplicación o desinstalarla elimina la partida.

## Partida

En las diez rondas puedes usar el comodín para sustituir una carta, incluso en la escala real. Cada comodín que quede en la mano vale 20 puntos.

- Agrega o quita jugadores antes de comenzar. Los nombres vacíos reciben un número.
- Escribe cada puntaje o usa **Contar** para seleccionar las cartas restantes. Toca una carta seleccionada para quitarla. Guarda una mano vacía para anotar cero.
- Revisa los puntajes antes de confirmar. Las rondas cerradas se consultan en **Historial**.
- Al terminar gana el menor total. Los empates comparten posición. **Jugar de nuevo** conserva los nombres y borra los puntajes.

Las combinaciones y valores se definen en `app/src/main/assets/game.js`. Las dos últimas escalas usan 13 cartas de la misma pinta.

## Prueba de interfaz

Con Node.js, playwright-core y Chromium disponibles, ejecuta `CHROME_PATH=/ruta/a/chromium node test.cjs`. La prueba recorre diez rondas y guarda capturas en `build/`.

## Publicar una versión

Descarga el APK firmado desde [Releases](https://github.com/juanPabloOrmeno/cariocas/releases/latest). La versión instalada desde Android Studio usa otra firma. Termina la partida antes de desinstalar esa versión porque se perderán los datos locales.

Para publicar, incrementa `versionCode` y actualiza `versionName` en `app/build.gradle`. Sube los cambios a main y envía una etiqueta nueva, por ejemplo:

```sh
git tag v1.2
git push origin v1.2
```

GitHub Actions compila, firma y verifica el APK y crea una Release con `Cariocas.apk` y su suma SHA-256. Si falla antes de publicar, puedes volver a ejecutar el flujo seleccionando esa etiqueta en Actions.

La firma usa los secretos de Actions `KEYSTORE_BASE64` (PKCS12 en base64, alias cariocas) y `STORE_PASSWORD`. Conserva una copia de seguridad privada de la clave y su contraseña fuera de Git. No cambies la firma para las actualizaciones.
