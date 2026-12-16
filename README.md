# Split Together Mini App

Formulario estático para registrar gastos desde un botón de teclado de Telegram. Al abrir la página directamente se muestra una demostración con datos ficticios y el envío desactivado.

La configuración temporal se recibe en el fragmento de la URL. No compartas el enlace del formulario. Los datos se devuelven con Telegram.WebApp.sendData al bot para validación y confirmación. El repositorio no contiene el bot ni su base de datos.

GitHub Pages sirve los archivos de la raíz de main. No requiere compilación.

El formulario de recordatorios se abre desde /recordatorios en Telegram. reminder.html y reminder.js reciben la configuración temporal en el fragmento y devuelven la selección al bot, que valida permisos y programa los envíos en hora de Costa Rica.
