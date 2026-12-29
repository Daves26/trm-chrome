# TRM oficial del día

Extensión de Chrome que muestra la TRM oficial de Colombia (pesos por dólar) en la barra del navegador.

![Ventana de la extensión en tema claro y oscuro](docs/ventana.png)

## Qué muestra

- **En la barra:** la TRM de hoy sin decimales. El fondo es verde si el valor es de hoy y naranja si es de otro día o no hay datos.
- **Al pulsar el icono:** el valor completo, con botones para copiarlo y actualizarlo.
- **La TRM siguiente:** aparece cuando ya está publicada, normalmente desde la tarde. La flecha verde indica que el dólar sube y la roja, que baja.

## Instalar

Necesitas Chrome 110 o posterior.

1. Descarga el [ZIP del proyecto](https://github.com/Daves26/trm-chrome/archive/refs/heads/main.zip) y descomprímelo en una carpeta que no vayas a borrar. Chrome usa los archivos desde ahí.
2. Abre `chrome://extensions` en Chrome.
3. Activa **Modo de desarrollador**, arriba a la derecha.
4. Pulsa **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
5. Para tener la TRM siempre a la vista, pulsa el icono de la pieza de rompecabezas en la barra de Chrome y fija **TRM oficial del día**.

Si usas Git, puedes clonar el proyecto en lugar de descargar el ZIP:

```sh
git clone https://github.com/Daves26/trm-chrome.git
```

## Actualizar a una versión nueva

1. Descarga el ZIP otra vez y reemplaza los archivos de la misma carpeta. Si clonaste el proyecto, ejecuta `git pull`.
2. En `chrome://extensions`, pulsa el botón de recargar de la extensión.

## De dónde salen los datos

La TRM la certifica la Superintendencia Financiera de Colombia. La extensión la consulta cada 30 minutos en [datos.gov.co](https://www.datos.gov.co/resource/32sa-8pi3.json) y, si esa fuente falla, en el servicio web de la [Superintendencia Financiera](https://www.superfinanciera.gov.co).

Sin conexión, muestra el último valor guardado y avisa si no es de hoy.

## Permisos

- **`alarms`:** consultar la TRM cada 30 minutos.
- **`storage`:** guardar el último valor en tu equipo.
- **Acceso a `datos.gov.co` y `superfinanciera.gov.co`:** leer la TRM.

La extensión no recoge datos personales ni lee las páginas que visitas.

Este proyecto no está afiliado a la Superintendencia Financiera.
