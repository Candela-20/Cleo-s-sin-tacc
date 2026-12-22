# Cómo compartir la página entre varios celulares

Esto se hace **una sola vez**, desde una compu. Lleva unos 10 minutos.

1. Entrá a https://sheets.new con tu cuenta de Google. Se crea una planilla nueva. Ponele de nombre "Cleo's datos".
2. Arriba, tocá **Extensiones → Apps Script**.
3. Borrá todo lo que aparece escrito. Copiá todo el contenido de [codigo.gs](codigo.gs) y pegalo ahí. Tocá el disquete (Guardar).
4. Tocá **Implementar → Nueva implementación**.
   - En el engranaje elegí **Aplicación web**.
   - "Ejecutar como": **Yo**.
   - "Quién tiene acceso": **Cualquier persona**.
   - Tocá **Implementar**.
5. Google pide permiso. Tocá **Autorizar acceso** y elegí tu cuenta.
   - Si dice "Google no verificó esta app", tocá **Configuración avanzada** y después **Ir a … (no seguro)**. Es normal: la app la hiciste vos.
6. Copiá la **URL de la aplicación web**: es un link largo que termina en `/exec`.
7. Abrí la página de Cleo's. En **Costos y precios**, abajo de todo, abrí **Compartir con otro celu**. Pegá el link y tocá **Conectar**.
8. Tocá **Copiar link para otro celu** y mandáselo a tu mamá por WhatsApp. Ella lo abre **una vez** y queda conectada. Después entra a la página como siempre.

## Cómo funciona

- Todo lo que se carga se guarda solo, en un segundo, y lo ven todos los celus conectados.
- La página se actualiza cada medio minuto y cada vez que la volvés a abrir.
- En la planilla, las hojas **Pedidos**, **Recetas** y **Stock** se actualizan solas, para que las puedas ver o imprimir.
- No toques la hoja **datos**: ahí está todo guardado.
- No compartas el link que termina en `/exec` con nadie más: con ese link se pueden ver y cambiar los datos.
