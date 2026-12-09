# Kinepolis

Sesiones de Kinepolis en Gladys: las películas aún en cartelera hoy, las sesiones restantes y la próxima sesión de su cine.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Kinepolis** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e introduzca el **identificador del cine** (el del sitio web de Kinepolis), la zona horaria y el intervalo de actualización (mínimo un minuto, una hora por defecto). Haga clic en **Probar la conexión** para comprobarlo. La integración usa la nube y está pensada para los países de Kinepolis (BE, FR, ES, NL, LU, CH, PL, CA). La dirección del servicio no es una API pública oficial: cámbiela en la configuración si Kinepolis la mueve.

## Uso

Encuentre el dispositivo cine en Gladys: expone las _películas restantes hoy_, las _sesiones restantes hoy_ y los _minutos hasta la próxima sesión_.

## Escenas y paneles

- **Disparador** _Nueva película en cartelera_: se emite cuando una película aparece en cartelera (variables: título, cine, sesiones). La primera lectura tras un arranque solo registra la cartelera.
- **Acción** _Actualizar las sesiones_: lee la cartelera ahora y devuelve el número de películas, las sesiones restantes y la próxima sesión.
- **Widget** _Sesiones de hoy_: películas aún en cartelera hoy con sus horarios y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-kinepolis/issues).
