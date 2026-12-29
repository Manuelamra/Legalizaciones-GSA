// Pegar en la hoja de Google: Extensiones > Apps Script
const CLAVE = 'CAMBIA-ESTA-CLAVE';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.clave !== CLAVE) return salida({ok:false, error:'clave'});
    lock.waitLock(30000);
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = libro.getSheetByName('Gastos') || libro.insertSheet('Gastos');
    if (!hoja.getLastRow()) hoja.appendRow(['ID','Trabajador','Fecha','Categoría','Valor','Proveedor','NIT','Factura','Foto','Estado','Recibido']);
    const ids = hoja.getRange(1,1,hoja.getLastRow(),1).getValues().map(f => f[0]);
    const fila = ids.indexOf(d.uid) + 1;
    if (d.borrado) {
      if (fila) hoja.getRange(fila,10).setValue('Eliminado');
    } else if (!fila) {
      let foto = '';
      if (d.foto) {
        const blob = Utilities.newBlob(Utilities.base64Decode(d.foto.split(',')[1]), 'image/jpeg',
          limpio(d.nombre) + '_' + d.fecha + '_' + d.uid + '.jpg');
        foto = carpeta().createFile(blob).getUrl();
      }
      hoja.appendRow([d.uid, limpio(d.nombre), d.fecha, limpio(d.cat), Number(d.valor),
        limpio(d.prov), limpio(d.nit), limpio(d.num), foto, 'Activo', new Date()]);
    }
    return salida({ok:true});
  } catch (err) {
    return salida({ok:false, error:String(err)});
  } finally {
    lock.releaseLock();
  }
}
function carpeta() {
  const it = DriveApp.getFoldersByName('Facturas legalizaciones');
  return it.hasNext() ? it.next() : DriveApp.createFolder('Facturas legalizaciones');
}
// Evita que un texto se ejecute como fórmula
function limpio(v) { v = String(v || ''); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function salida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
