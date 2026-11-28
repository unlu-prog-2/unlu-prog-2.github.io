export function fechaLocal(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function proximaEntrega(entregas, hoy) {
  let proxima = null;
  for (const entrega of entregas) {
    if (entrega.entrega >= hoy && (proxima === null || entrega.entrega < proxima.entrega)) {
      proxima = entrega;
    }
  }
  return proxima;
}

function formatearDia(fecha) {
  const [, mes, dia] = fecha.split('-');
  return `${dia}/${mes}`;
}

function mostrarProximaEntrega() {
  const datos = document.getElementById('datos-entregas');
  const caja = document.getElementById('proxima-entrega');
  if (!datos || !caja) return;

  const proxima = proximaEntrega(JSON.parse(datos.textContent), fechaLocal(new Date()));
  if (!proxima) return;

  const enlace = document.createElement('a');
  enlace.href = proxima.url;
  enlace.textContent = proxima.titulo;
  caja.replaceChildren(
    'Próxima entrega: ',
    enlace,
    ` · Unidad ${proxima.unidad} — ${formatearDia(proxima.entrega)}`,
  );
  caja.hidden = false;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mostrarProximaEntrega);
  } else {
    mostrarProximaEntrega();
  }
}
