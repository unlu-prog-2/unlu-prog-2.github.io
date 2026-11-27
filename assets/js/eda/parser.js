const TIPOS = ['pila', 'arreglo', 'enlazada'];
const RE_VISTA = /^vista\s+(\S+)(?:\s+\[([^\]]+)\])?\s*:\s*(\S+)\s*(.*)$/;
const RE_NOTA = /^nota\s+(\S+)\s*:\s*(.*)$/;

function partirPalabras(texto) {
  return texto.trim() === '' ? [] : texto.trim().split(/\s+/);
}

function leerOpciones(tipo, textoOpciones, cantidadCeldas) {
  const palabras = partirPalabras(textoOpciones);
  if (tipo === 'pila') {
    return palabras.length ? { error: 'pila no admite opciones' } : { opciones: [] };
  }
  const opciones = [];
  for (const palabra of palabras) {
    const [nombre, indiceTexto, ...sobrante] = palabra.split('=');
    if (tipo === 'enlazada') {
      if (indiceTexto !== undefined) {
        return { error: `en una enlazada, "${nombre}" no lleva índice` };
      }
      opciones.push({ nombre, indice: null });
      continue;
    }
    if (indiceTexto === undefined) {
      return { error: `en un arreglo, "${nombre}" necesita un índice (${nombre}=N)` };
    }
    if (!/^\d+$/.test(indiceTexto) || sobrante.length) {
      return { error: `el índice de "${nombre}" debe ser un número entero` };
    }
    const indice = Number(indiceTexto);
    if (indice > cantidadCeldas) {
      return { error: `${nombre}=${indice} queda fuera del arreglo (${cantidadCeldas} celdas)` };
    }
    opciones.push({ nombre, indice });
  }
  return { opciones };
}

export function parsearEda(texto) {
  const vistas = [];
  const errores = [];
  const notas = [];
  const nombres = new Set();

  texto.split(/\r?\n/).forEach((crudo, i) => {
    const linea = i + 1;
    const contenido = crudo.trim();
    if (contenido === '') return;
    const error = (mensaje) => errores.push({ linea, mensaje });
    const palabra = contenido.split(/\s+/)[0];

    if (palabra === 'nota') {
      const m = RE_NOTA.exec(contenido);
      if (!m) return error('formato esperado: nota <Nombre>: <texto>');
      notas.push({ linea, nombre: m[1], texto: m[2].trim() });
      return;
    }
    if (palabra !== 'vista') {
      return error('la línea debe empezar con "vista" o "nota"');
    }
    const m = RE_VISTA.exec(contenido);
    if (!m) return error('formato esperado: vista <Nombre> [etiqueta]: <tipo> <elementos> | <opciones>');
    const [, nombre, etiqueta, tipo, resto] = m;
    if (nombres.has(nombre)) return error(`vista repetida "${nombre}"`);
    nombres.add(nombre);
    if (!TIPOS.includes(tipo)) return error(`tipo desconocido "${tipo}"`);

    const barra = resto.indexOf('|');
    const textoElementos = barra === -1 ? resto : resto.slice(0, barra);
    const textoOpciones = barra === -1 ? '' : resto.slice(barra + 1);
    const elementos = partirPalabras(textoElementos)
      .map((e) => (tipo === 'arreglo' && e === '_' ? null : e));
    const resultado = leerOpciones(tipo, textoOpciones, elementos.length);
    if (resultado.error) return error(resultado.error);

    vistas.push({
      nombre,
      etiqueta: etiqueta ? etiqueta.trim() : null,
      tipo,
      elementos,
      opciones: resultado.opciones,
      nota: null,
    });
  });

  for (const nota of notas) {
    const vista = vistas.find((v) => v.nombre === nota.nombre);
    if (vista) vista.nota = nota.texto;
    else if (!nombres.has(nota.nombre)) {
      errores.push({ linea: nota.linea, mensaje: `no existe la vista "${nota.nombre}"` });
    }
  }
  if (!nombres.size && !errores.length) {
    errores.push({ linea: 1, mensaje: 'el bloque no tiene vistas' });
  }
  errores.sort((a, b) => a.linea - b.linea);
  return { vistas: errores.length ? [] : vistas, errores };
}
