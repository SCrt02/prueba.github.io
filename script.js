  window.addEventListener('scroll', function() {
    const nav = document.querySelector('nav');
    if (window.scrollY > window.innerHeight - 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  let clickCount = 0, clickTimer = null;

  document.getElementById('nav-logo').addEventListener('click', function() {
    clickCount++;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clickCount = 0; }, 600);
    if (clickCount >= 3) {
      clickCount = 0;
      toggleEditor();
    }
  });

  let editorAbierto = false;

  function toggleEditor() {
    editorAbierto = !editorAbierto;
    const panel = document.getElementById('editor-panel');
    const hint = document.getElementById('editor-toggle-hint');
    if (editorAbierto) {
      panel.classList.add('visible');
      document.body.classList.add('editor-mode');
      hint.style.display = 'block';
      habilitarEdicionDirecta();
      sincronizarCampos();
      actualizarPrevistaEditor();
    } else {
      cerrarEditor();
    }
  }

  function cerrarEditor() {
    editorAbierto = false;
    document.getElementById('editor-panel').classList.remove('visible');
    document.getElementById('editor-toggle-hint').style.display = 'none';
    document.body.classList.remove('editor-mode');
  }

  (function() {
    const panel = document.getElementById('editor-panel');
    const dragHandle = document.getElementById('editor-drag-handle');
    const resizeHandle = document.getElementById('editor-resize-handle');

    let dragging = false, dragStartX, dragStartY, panelStartL, panelStartT;

    dragHandle.addEventListener('mousedown', function(e) {
      if (e.target.tagName === 'BUTTON') return;
      dragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      const rect = panel.getBoundingClientRect();
      panelStartL = rect.left;
      panelStartT = rect.top;
      e.preventDefault();
    });

    dragHandle.addEventListener('touchstart', function(e) {
      if (e.target.tagName === 'BUTTON') return;
      dragging = true;
      dragStartX = e.touches[0].clientX;
      dragStartY = e.touches[0].clientY;
      const rect = panel.getBoundingClientRect();
      panelStartL = rect.left;
      panelStartT = rect.top;
    }, { passive: true });

    let resizing = false, resStartX, resStartY, resStartW, resStartH;

    resizeHandle.addEventListener('mousedown', function(e) {
      resizing = true;
      resStartX = e.clientX;
      resStartY = e.clientY;
      resStartW = panel.offsetWidth;
      resStartH = panel.offsetHeight;
      e.preventDefault();
      e.stopPropagation();
    });

    document.addEventListener('mousemove', function(e) {
      if (dragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        let newL = panelStartL + dx;
        let newT = panelStartT + dy;
        newL = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, newL));
        newT = Math.max(0, Math.min(window.innerHeight - 60, newT));
        panel.style.left = newL + 'px';
        panel.style.top  = newT + 'px';
        panel.style.right = 'auto';
      }
      if (resizing) {
        const newW = Math.max(260, resStartW + (e.clientX - resStartX));
        const newH = Math.max(200, resStartH + (e.clientY - resStartY));
        panel.style.width = newW + 'px';
        panel.style.maxHeight = newH + 'px';
      }
    });

    document.addEventListener('touchmove', function(e) {
      if (dragging) {
        const dx = e.touches[0].clientX - dragStartX;
        const dy = e.touches[0].clientY - dragStartY;
        let newL = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, panelStartL + dx));
        let newT = Math.max(0, Math.min(window.innerHeight - 60, panelStartT + dy));
        panel.style.left = newL + 'px';
        panel.style.top  = newT + 'px';
        panel.style.right = 'auto';
      }
    }, { passive: true });

    document.addEventListener('mouseup', function() { dragging = false; resizing = false; });
    document.addEventListener('touchend', function() { dragging = false; });
  })();
  function mostrarTab(id) {
    document.querySelectorAll('.editor-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.editor-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    event.target.classList.add('active');
  }

  function habilitarEdicionDirecta() {
    document.querySelectorAll('[data-editable]').forEach(el => {
      if (!el.getAttribute('contenteditable')) {
        el.setAttribute('contenteditable', 'true');
      }
    });
  }

  function actualizarTexto(id, valor) {
    const el = document.querySelector('[data-editable="' + id + '"]');
    if (el) el.textContent = valor;
  }

  function sincronizarCampos() {
    const mapa = {
      'ed-inicio-titulo': 'inicio-titulo',
      'ed-inicio-sub': 'inicio-subtitulo',
      'ed-inicio-sem': 'inicio-semestre',
      'ed-intro-tit': 'intro-titulo',
      'ed-intro-txt': 'intro-texto',
      'ed-footer': 'footer-texto'
    };
    for (const [inputId, dataId] of Object.entries(mapa)) {
      const el = document.querySelector('[data-editable="' + dataId + '"]');
      const input = document.getElementById(inputId);
      if (el && input) input.value = el.textContent.trim();
    }
  }

  const STORAGE_KEY = 'sc-imagenes-v1';

  function cargarImagenesGuardadas() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch(e) { return {}; }
  }

  function guardarImagenes(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  window.addEventListener('DOMContentLoaded', function() {
    const data = cargarImagenesGuardadas();
    for (const [temaId, urls] of Object.entries(data)) {
      urls.forEach(url => crearImgWrapper(temaId, url));
    }
    actualizarPrevistaEditor();
  });

  function agregarImagenPorLink() {
    const url = document.getElementById('img-link-input').value.trim();
    const temaId = document.getElementById('img-tema-select').value;
    const errEl = document.getElementById('img-link-error');
    errEl.style.display = 'none';

    if (!url) return;

    const test = new Image();
    test.onload = function() {
      const data = cargarImagenesGuardadas();
      if (!data[temaId]) data[temaId] = [];
      data[temaId].push(url);
      guardarImagenes(data);

      crearImgWrapper(temaId, url);
      actualizarPrevistaEditor();
      document.getElementById('img-link-input').value = '';
    };
    test.onerror = function() {
      errEl.style.display = 'block';
    };
    test.src = url;
  }

  function eliminarImagen(temaId, url) {
    const data = cargarImagenesGuardadas();
    if (data[temaId]) {
      data[temaId] = data[temaId].filter(u => u !== url);
      guardarImagenes(data);
    }
    const contenedor = document.querySelector('[data-img-id="' + temaId + '"]');
    if (contenedor) {
      contenedor.querySelectorAll('.img-wrapper').forEach(w => {
        if (w.dataset.imgUrl === url) w.remove();
      });
      if (!contenedor.querySelector('.img-wrapper')) {
        if (!contenedor.querySelector('.placeholder')) {
          const ph = document.createElement('div');
          ph.className = 'placeholder';
          const iconos = {'tema1-img':'🖥️','tema2-img':'⚙️','tema3-img':'💾','tema4-img':'🌐','tema5-img':'📄'};
          ph.textContent = iconos[temaId] || '🖼️';
          contenedor.appendChild(ph);
        }
      }
    }
    actualizarPrevistaEditor();
  }

  function actualizarPrevistaEditor() {
    const lista = document.getElementById('img-preview-lista');
    if (!lista) return;
    const data = cargarImagenesGuardadas();
    const nombres = {
      'tema1-img':'Tema 1','tema2-img':'Tema 2','tema3-img':'Tema 3',
      'tema4-img':'Tema 4','tema5-img':'Tema 5'
    };
    lista.innerHTML = '';
    for (const [temaId, urls] of Object.entries(data)) {
      if (!urls.length) continue;
      const bloque = document.createElement('div');
      bloque.style.marginBottom = '10px';
      bloque.innerHTML = `<p style="font-size:0.78rem;color:#60a5fa;margin-bottom:4px;">${nombres[temaId] || temaId}</p>`;
      urls.forEach(url => {
        const fila = document.createElement('div');
        fila.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:4px;';
        fila.innerHTML = `
          <img src="${url}" style="width:40px;height:30px;object-fit:cover;border-radius:4px;flex-shrink:0;">
          <span style="flex:1;font-size:0.7rem;color:#94a3b8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${url}</span>
          <button onclick="eliminarImagen('${temaId}','${url.replace(/'/g,"\\'")}')"
            style="background:#dc2626;border:none;color:#fff;border-radius:4px;padding:2px 7px;cursor:pointer;font-size:0.75rem;flex-shrink:0;">✕</button>
        `;
        bloque.appendChild(fila);
      });
      lista.appendChild(bloque);
    }
    if (!lista.innerHTML) {
      lista.innerHTML = '<p style="font-size:0.75rem;color:#64748b;">Aún no hay imágenes agregadas.</p>';
    }
  }

  function crearImgWrapper(temaId, url) {
    const contenedor = document.querySelector('[data-img-id="' + temaId + '"]');
    if (!contenedor) return;

    const ph = contenedor.querySelector('.placeholder');
    if (ph) ph.remove();

    contenedor.style.position = 'relative';
    contenedor.style.overflow = 'hidden';

    const wrapper = document.createElement('div');
    wrapper.className = 'img-wrapper';
    wrapper.dataset.imgUrl = url;
    wrapper.style.cssText = `
      position: absolute;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%) rotate(0deg);
      width: 80%; height: 80%;
      cursor: move;
      user-select: none;
      box-sizing: border-box;
    `;

    const img = document.createElement('img');
    img.src = url;
    img.style.cssText = 'width:100%; height:100%; object-fit:cover; display:block; pointer-events:none;';
    wrapper.appendChild(img);

    const handleDirs = ['nw','n','ne','e','se','s','sw','w'];
    const cursors = {nw:'nw-resize',n:'n-resize',ne:'ne-resize',e:'e-resize',se:'se-resize',s:'s-resize',sw:'sw-resize',w:'w-resize'};
    handleDirs.forEach(dir => {
      const h = document.createElement('div');
      h.className = 'img-handle';
      h.dataset.dir = dir;
      h.style.cssText = `
        position:absolute; width:12px; height:12px;
        background:#1a56db; border:2px solid #fff;
        border-radius:50%; z-index:10;
        cursor:${cursors[dir]};
        ${dir.includes('n') ? 'top:-6px;' : dir.includes('s') ? 'bottom:-6px;' : 'top:calc(50% - 6px);'}
        ${dir.includes('w') ? 'left:-6px;' : dir.includes('e') ? 'right:-6px;' : 'left:calc(50% - 6px);'}
      `;
      wrapper.appendChild(h);
    });

    const rotHandle = document.createElement('div');
    rotHandle.className = 'img-rotate-handle';
    rotHandle.innerHTML = '↻';
    rotHandle.style.cssText = `
      position:absolute; top:-38px; left:calc(50% - 14px);
      width:28px; height:28px; background:#1a56db; color:#fff;
      border-radius:50%; display:flex; align-items:center; justify-content:center;
      font-size:16px; cursor:grab; z-index:10; border:2px solid #fff; line-height:1;
    `;
    wrapper.appendChild(rotHandle);

    const rotLine = document.createElement('div');
    rotLine.style.cssText = `
      position:absolute; top:-16px; left:calc(50% - 1px);
      width:2px; height:16px; background:#1a56db; z-index:9;
    `;
    wrapper.appendChild(rotLine);

    contenedor.appendChild(wrapper);

    let dragging=false, startX, startY, startLeft, startTop;
    let curRot=0;
    let resizing=false, resizeDir='', resStartX, resStartY, resStartW, resStartH;
    let rotating=false, rotStartAngle, rotStartMouse;

    function getTransform() { return `translate(-50%,-50%) rotate(${curRot}deg)`; }

    wrapper.addEventListener('mousedown', function(ev) {
      if (ev.target.classList.contains('img-handle') || ev.target.classList.contains('img-rotate-handle')) return;
      if (!document.body.classList.contains('editor-mode')) return;
      dragging=true;
      const rect=contenedor.getBoundingClientRect(), wRect=wrapper.getBoundingClientRect();
      startX=ev.clientX; startY=ev.clientY;
      startLeft=wRect.left+wRect.width/2-rect.left;
      startTop=wRect.top+wRect.height/2-rect.top;
      ev.preventDefault();
    });

    wrapper.querySelectorAll('.img-handle').forEach(h => {
      h.addEventListener('mousedown', function(ev) {
        if (!document.body.classList.contains('editor-mode')) return;
        resizing=true; resizeDir=this.dataset.dir;
        resStartX=ev.clientX; resStartY=ev.clientY;
        const wRect=wrapper.getBoundingClientRect();
        resStartW=wRect.width; resStartH=wRect.height;
        ev.stopPropagation(); ev.preventDefault();
      });
    });

    rotHandle.addEventListener('mousedown', function(ev) {
      if (!document.body.classList.contains('editor-mode')) return;
      rotating=true;
      const wRect=wrapper.getBoundingClientRect();
      const cx=wRect.left+wRect.width/2, cy=wRect.top+wRect.height/2;
      rotStartMouse=Math.atan2(ev.clientY-cy, ev.clientX-cx)*180/Math.PI;
      rotStartAngle=curRot;
      ev.stopPropagation(); ev.preventDefault();
    });

    document.addEventListener('mousemove', function(ev) {
      const rect=contenedor.getBoundingClientRect();
      if (dragging) {
        wrapper.style.left=(startLeft+(ev.clientX-startX))+'px';
        wrapper.style.top=(startTop+(ev.clientY-startY))+'px';
        wrapper.style.transform=getTransform();
      }
      if (resizing) {
        const dx=ev.clientX-resStartX, dy=ev.clientY-resStartY;
        let nW=resStartW, nH=resStartH;
        if (resizeDir.includes('e')) nW=Math.max(60,resStartW+dx);
        if (resizeDir.includes('s')) nH=Math.max(60,resStartH+dy);
        if (resizeDir.includes('w')) nW=Math.max(60,resStartW-dx);
        if (resizeDir.includes('n')) nH=Math.max(60,resStartH-dy);
        wrapper.style.width=nW+'px'; wrapper.style.height=nH+'px';
      }
      if (rotating) {
        const wRect=wrapper.getBoundingClientRect();
        const cx=wRect.left+wRect.width/2, cy=wRect.top+wRect.height/2;
        const angle=Math.atan2(ev.clientY-cy, ev.clientX-cx)*180/Math.PI;
        curRot=rotStartAngle+(angle-rotStartMouse);
        wrapper.style.transform=getTransform();
      }
    });

    document.addEventListener('mouseup', ()=>{ dragging=false; resizing=false; rotating=false; });

    function actualizarHandles() {
      const en=document.body.classList.contains('editor-mode');
      wrapper.querySelectorAll('.img-handle,.img-rotate-handle').forEach(h=>h.style.display=en?'flex':'none');
      rotLine.style.display=en?'block':'none';
      wrapper.style.cursor=en?'move':'default';
      wrapper.style.outline=en?'2px dashed #1a56db':'none';
    }
    actualizarHandles();
    const obs=new MutationObserver(actualizarHandles);
    obs.observe(document.body,{attributes:true,attributeFilter:['class']});
  }

  function cambiarColorPrincipal(color) {
    document.querySelector('nav').style.background = color;
    document.querySelector('#inicio').style.background = `linear-gradient(135deg, ${color}, ${color}cc, ${color}99)`;
    document.querySelector('footer').style.background = color;
    document.querySelectorAll('.integrante-card').forEach(c => c.style.borderLeftColor = color);
    document.querySelectorAll('.tema-separador').forEach(s => s.style.background = `linear-gradient(90deg, ${color}, #aaa, ${color})`);
    document.querySelectorAll('#temas > h2, #videos h2, #integrantes h2, #intro h2').forEach(h => h.style.color = color);
    document.querySelectorAll('.tema-texto h3').forEach(h => h.style.color = color);
    const style = document.getElementById('curva-style') || (() => {
      const s = document.createElement('style');
      s.id = 'curva-style';
      document.head.appendChild(s);
      return s;
    })();
    style.textContent = `.curva-derecha::after { background: ${color} !important; } .curva-izquierda::after { background: ${color} !important; }`;
  }

  function cambiarColorTitulos(color) {
    document.querySelectorAll('h1,h2,h3,h4').forEach(h => h.style.color = color);
  }

  document.getElementById('font-size').addEventListener('input', function() {
    document.getElementById('font-size-label').textContent = this.value + 'px';
  });

  function resetearDiseno() {
    location.reload();
  }

  function ajustarAlto(selector, valor) {
    const el = document.querySelector(selector);
    if (el) el.style.paddingTop = (parseInt(valor) * 0.4) + 'px';
  }

  function toggleSeccion(selector, valor) {
    const el = document.querySelector(selector);
    if (el) el.style.display = valor;
  }

  function agregarIntegrante() {
    const nombre = document.getElementById('nuevo-nombre').value.trim();
    const carne = document.getElementById('nuevo-carne').value.trim();
    if (!nombre) { alert('Escribe un nombre.'); return; }
    const grid = document.getElementById('integrantes-grid');
    const card = document.createElement('div');
    card.className = 'integrante-card';
    card.innerHTML = `<div class="nombre" contenteditable="true">${nombre}</div>
      <div class="carne" contenteditable="true">Carné: ${carne || '0000-00-0000'}</div>`;
    grid.appendChild(card);
    document.getElementById('nuevo-nombre').value = '';
    document.getElementById('nuevo-carne').value = '';
  }

  function guardarPagina() {
    const clone = document.documentElement.cloneNode(true);

    clone.querySelectorAll('[contenteditable]').forEach(el => {
      el.removeAttribute('contenteditable');
    });

    const panel = clone.querySelector('#editor-panel');
    if (panel) panel.classList.remove('visible');
    clone.querySelector('body').classList.remove('editor-mode');
    clone.querySelector('body').style.marginRight = '0';

    const hint = clone.querySelector('#editor-toggle-hint');
    if (hint) hint.style.display = 'none';

    const nav = clone.querySelector('nav');
    if (nav) nav.classList.remove('scrolled');

    const scriptLimpiar = clone.querySelector('script[data-limpiar-storage]');
    if (!scriptLimpiar) {
      const imgData = {};
      document.querySelectorAll('[data-img-id]').forEach(contenedor => {
        const temaId = contenedor.dataset.imgId;
        const urls = [];
        contenedor.querySelectorAll('.img-wrapper').forEach(w => {
          if (w.dataset.imgUrl) urls.push(w.dataset.imgUrl);
        });
        if (urls.length) imgData[temaId] = urls;
      });

      const s = clone.ownerDocument.createElement('script');
      s.setAttribute('data-limpiar-storage', '1');
      s.textContent = `
        // Al abrir el archivo guardado, sincronizar localStorage con las imágenes del HTML
        (function() {
          var imgData = ${JSON.stringify(imgData)};
          localStorage.setItem('sc-imagenes-v1', JSON.stringify(imgData));
        })();
      `;
      clone.querySelector('body').insertBefore(s, clone.querySelector('body').firstChild);
    }

    const htmlString = '<!DOCTYPE html>\n' + clone.outerHTML;
    const blob = new Blob([htmlString], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    const btn = document.querySelector('[onclick="guardarPagina()"]');
    if (btn) {
      const orig = btn.textContent;
      btn.textContent = '✅ Guardado';
      btn.style.background = '#16a34a';
      setTimeout(() => { btn.textContent = orig; btn.style.background = '#22c55e'; }, 2000);
    }
  }