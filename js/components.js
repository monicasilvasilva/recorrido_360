// ==========================================================================
// A-Frame Components, Advanced Interaction & Dynamic Tour Manager - IES CINOC
// Optimized: reduced DOM ops, pooled entities, efficient texture swaps
// ==========================================================================

class TourManager {
  constructor() {
    this.currentSceneId = 0;
    this.sky1 = null;
    this.sky2 = null;
    this.activeSky = null;
    this.inactiveSky = null;
    this.hotspotsContainer = null;
    this.particlesContainer = null;
    
    // Zoom y Cámara
    this.camera = null;
    this.currentFov = 80;
    
    this.isTransitioning = false;
    
    // Cache de texturas para optimización
    this._textureCache = new Map();
    this._maxCacheSize = 5;
  }

  init() {
    this.sky1 = document.querySelector('#sky1');
    this.sky2 = document.querySelector('#sky2');
    this.hotspotsContainer = document.querySelector('#hotspots-container');
    this.particlesContainer = document.querySelector('#particles-container');
    this.camera = document.querySelector('#camera');
    
    this.activeSky = this.sky1;
    this.inactiveSky = this.sky2;

    this.loadSceneImmediate(0);
    this.buildHTMLSidebar();
    this.setupAudio();
    this.setupZoom();
  }

  // Carga inicial rápida de la primera escena
  loadSceneImmediate(sceneId) {
    const scene = window.tourData[sceneId];
    this.currentSceneId = sceneId;

    this.activeSky.setAttribute('material', {
      shader: 'flat',
      src: scene.image,
      opacity: 1,
      transparent: true,
      side: 'back'
    });
    this.inactiveSky.setAttribute('material', 'opacity: 0; transparent: true');

    this.renderSceneVR(sceneId);
    this.updateUI(sceneId);

    // Precarga de escenas adyacentes (lazy)
    this._precacheAdjacentScenes(sceneId);

    setTimeout(() => {
      const loader = document.getElementById('loader');
      if (loader) loader.classList.add('fade-out');
    }, 800);
  }

  // Precarga texturas de las escenas adyacentes para transiciones instantáneas
  _precacheAdjacentScenes(sceneId) {
    const scene = window.tourData[sceneId];
    if (!scene || !scene.hotspots) return;
    
    // Precarga solo las primeras 2 adyacentes
    const targets = scene.hotspots.slice(0, 2);
    targets.forEach(hs => {
      const targetScene = window.tourData[hs.targetId];
      if (targetScene && !this._textureCache.has(targetScene.image)) {
        const img = new Image();
        img.src = targetScene.image;
        this._textureCache.set(targetScene.image, img);
        
        // Evitar que la caché crezca sin límite
        if (this._textureCache.size > this._maxCacheSize) {
          const firstKey = this._textureCache.keys().next().value;
          this._textureCache.delete(firstKey);
        }
      }
    });
  }

  // Navegar a una escena con Crossfade
  changeScene(sceneId) {
    if (this.isTransitioning || sceneId === this.currentSceneId) return;
    if (sceneId < 0 || sceneId >= window.tourData.length) return;
    this.isTransitioning = true;

    const loader = document.getElementById('loader');
    if (loader) loader.classList.remove('fade-out');

    const scene = window.tourData[sceneId];
    this.currentSceneId = sceneId;

    // Cargar textura en domo inactivo
    this.inactiveSky.setAttribute('material', {
      shader: 'flat',
      src: scene.image,
      opacity: 0,
      transparent: true,
      side: 'back'
    });

    const onTextureLoaded = () => {
      this.inactiveSky.removeEventListener('materialtextureloaded', onTextureLoaded);

      this.inactiveSky.removeAttribute('animation');
      this.activeSky.removeAttribute('animation');

      this.inactiveSky.setAttribute('animation', {
        property: 'material.opacity',
        from: 0,
        to: 1,
        dur: 600,
        easing: 'easeInOutQuad'
      });

      this.activeSky.setAttribute('animation', {
        property: 'material.opacity',
        from: 1,
        to: 0,
        dur: 600,
        easing: 'easeInOutQuad'
      });

      setTimeout(() => {
        // Swap
        const temp = this.activeSky;
        this.activeSky = this.inactiveSky;
        this.inactiveSky = temp;

        this.renderSceneVR(sceneId);
        this.updateUI(sceneId);
        this._precacheAdjacentScenes(sceneId);

        if (loader) loader.classList.add('fade-out');
        this.isTransitioning = false;
      }, 650);
    };

    this.inactiveSky.addEventListener('materialtextureloaded', onTextureLoaded);
    
    // Timeout de seguridad si la textura no dispara el evento
    setTimeout(() => {
      if (this.isTransitioning) {
        this.inactiveSky.removeEventListener('materialtextureloaded', onTextureLoaded);
        onTextureLoaded();
      }
    }, 8000);
  }

  // Limpieza eficiente de contenedores 3D
  _clearContainer(container) {
    while (container.firstChild) {
      const child = container.firstChild;
      // Eliminar listeners si hay
      child.removeAttribute('animation');
      child.removeAttribute('animation__scale');
      child.removeAttribute('animation__rotate');
      container.removeChild(child);
    }
  }

  // Renderiza hotspots, caminos, cuadros 3D y partículas
  renderSceneVR(sceneId) {
    const scene = window.tourData[sceneId];
    
    // Limpieza optimizada
    this._clearContainer(this.hotspotsContainer);
    this._clearContainer(this.particlesContainer);

    // --- RENDERIZAR HOTSPOTS MULTI-DIRECCIONALES ---
    // Cada escena puede tener N hotspots con posiciones totalmente configurables
    scene.hotspots.forEach((hotspot) => {
      const hotspotEl = document.createElement('a-entity');
      hotspotEl.setAttribute('position', hotspot.position);
      hotspotEl.setAttribute('id', `hotspot-${sceneId}-${hotspot.targetId}`);
      
      const posParts = hotspot.position.split(' ').map(Number);
      const hX = posParts[0];
      const hZ = posParts[2];
      const angleRad = Math.atan2(hX, hZ);
      const angleDeg = angleRad * 180 / Math.PI;

      // Anillo base en suelo
      const ringFloor = document.createElement('a-ring');
      ringFloor.setAttribute('radius-inner', '0.22');
      ringFloor.setAttribute('radius-outer', '0.3');
      ringFloor.setAttribute('rotation', '-90 0 0');
      ringFloor.setAttribute('material', 'color: #10b981; shader: flat; side: double; opacity: 0.8');
      
      // Esfera central interactiva (más visible y fácil de clicar)
      const clickSphere = document.createElement('a-sphere');
      clickSphere.setAttribute('radius', '0.18');
      clickSphere.setAttribute('position', '0 0.4 0');
      clickSphere.setAttribute('material', 'color: #3b82f6; shader: flat; side: double; opacity: 0.85');
      clickSphere.setAttribute('class', 'interactable');
      
      clickSphere.addEventListener('click', () => {
        this.changeScene(hotspot.targetId);
      });

      // Animación de pulso
      clickSphere.setAttribute('animation', {
        property: 'scale',
        from: '1 1 1',
        to: '1.3 1.3 1.3',
        dir: 'alternate',
        dur: 1000,
        loop: true,
        easing: 'easeInOutSine'
      });

      // Hover
      clickSphere.addEventListener('mouseenter', () => {
        clickSphere.setAttribute('material', 'color: #10b981; opacity: 1');
      });
      clickSphere.addEventListener('mouseleave', () => {
        clickSphere.setAttribute('material', 'color: #3b82f6; opacity: 0.85');
      });

      // Flecha indicadora de dirección
      const arrowCone = document.createElement('a-cone');
      arrowCone.setAttribute('radius-bottom', '0.07');
      arrowCone.setAttribute('height', '0.2');
      arrowCone.setAttribute('position', '0 0.12 0');
      arrowCone.setAttribute('rotation', `0 ${hotspot.rotation || 0} 90`);
      arrowCone.setAttribute('material', 'color: #10b981; shader: flat');

      // Etiqueta de texto flotante (orientada hacia la cámara)
      const labelContainer = document.createElement('a-entity');
      labelContainer.setAttribute('rotation', `0 ${angleDeg} 0`);

      const textLabel = document.createElement('a-text');
      textLabel.setAttribute('value', hotspot.label);
      textLabel.setAttribute('align', 'center');
      textLabel.setAttribute('position', '0 0.75 0');
      textLabel.setAttribute('width', '3');
      textLabel.setAttribute('color', '#ffffff');
      textLabel.setAttribute('font', 'kelson');
      textLabel.setAttribute('scale', '0.7 0.7 0.7');

      const textBg = document.createElement('a-plane');
      textBg.setAttribute('position', '0 0.75 -0.02');
      textBg.setAttribute('width', '1.4');
      textBg.setAttribute('height', '0.28');
      textBg.setAttribute('material', 'color: #020617; opacity: 0.75; shader: flat');

      labelContainer.appendChild(textLabel);
      labelContainer.appendChild(textBg);

      hotspotEl.appendChild(ringFloor);
      hotspotEl.appendChild(clickSphere);
      hotspotEl.appendChild(arrowCone);
      hotspotEl.appendChild(labelContainer);

      this.hotspotsContainer.appendChild(hotspotEl);

      // Generar línea de camino luminosa (reducida para optimización)
      this._generatePathLightsOptimized(hX, hZ);
    });

    // --- RENDERIZAR PANELES DE TEXTO INSTITUCIONAL ---
    if (scene.paintings && scene.paintings.length > 0) {
      scene.paintings.forEach((painting, idx) => {
        const paintingContainer = document.createElement('a-entity');
        paintingContainer.setAttribute('position', painting.position);

        const posParts = painting.position.split(' ').map(Number);
        const pX = posParts[0];
        const pY = posParts[1];
        const pZ = posParts[2];
        const angleRad = Math.atan2(pX, pZ);
        const angleDeg = angleRad * 180 / Math.PI;

        // Orientar el panel y vaivén flotante sutil
        paintingContainer.setAttribute('rotation', `0 ${angleDeg} 0`);
        paintingContainer.setAttribute('animation', {
          property: 'position',
          from: `${pX} ${pY} ${pZ}`,
          to: `${pX} ${pY + 0.1} ${pZ}`,
          dur: 2500 + idx * 400,
          dir: 'alternate',
          loop: true,
          easing: 'easeInOutSine'
        });

        // Fondo oscuro semitransparente (interactivo)
        const bgEl = document.createElement('a-plane');
        bgEl.setAttribute('width', painting.width);
        bgEl.setAttribute('height', painting.height);
        bgEl.setAttribute('position', '0 0 -0.01');
        bgEl.setAttribute('material', 'color: #020617; opacity: 0.85; shader: flat; side: double');
        bgEl.setAttribute('class', 'interactable');
        
        bgEl.addEventListener('click', () => {
          this.openPaintingModal(painting);
        });
        
        paintingContainer.appendChild(bgEl);

        // Marco neón brillante
        const frameEl = document.createElement('a-plane');
        frameEl.setAttribute('width', painting.width + 0.1);
        frameEl.setAttribute('height', painting.height + 0.1);
        frameEl.setAttribute('position', '0 0 -0.02');
        frameEl.setAttribute('material', 'color: #10b981; shader: flat; side: double; opacity: 0.9');
        paintingContainer.appendChild(frameEl);

        // Efectos hover en el panel
        bgEl.addEventListener('mouseenter', () => {
          frameEl.setAttribute('material', 'color: #3b82f6; opacity: 1');
        });
        bgEl.addEventListener('mouseleave', () => {
          frameEl.setAttribute('material', 'color: #10b981; opacity: 0.9');
        });

        // Título del panel
        const titleEl = document.createElement('a-text');
        titleEl.setAttribute('value', "IES CINOC - Memoria Institucional");
        titleEl.setAttribute('align', 'center');
        titleEl.setAttribute('position', `0 ${painting.height / 2 - 0.25} 0.01`);
        titleEl.setAttribute('width', painting.width * 1.5);
        titleEl.setAttribute('color', '#10b981');
        titleEl.setAttribute('font', 'kelson');
        paintingContainer.appendChild(titleEl);

        // Texto Informativo (Descripción) directo en 3D
        const textEl = document.createElement('a-text');
        textEl.setAttribute('value', painting.description);
        textEl.setAttribute('align', 'center');
        textEl.setAttribute('baseline', 'top');
        textEl.setAttribute('position', `0 ${painting.height / 2 - 0.55} 0.01`);
        textEl.setAttribute('width', painting.width * 0.9);
        textEl.setAttribute('wrap-count', '52');
        textEl.setAttribute('color', '#ffffff');
        textEl.setAttribute('font', 'kelson');
        paintingContainer.appendChild(textEl);

        // Indicador interactivo "Clic para ampliar"
        const clickHint = document.createElement('a-text');
        clickHint.setAttribute('value', "(Clic para ampliar cuadro \uD83D\uDD0D)");
        clickHint.setAttribute('align', 'center');
        clickHint.setAttribute('position', `0 ${-painting.height / 2 + 0.25} 0.01`);
        clickHint.setAttribute('width', painting.width * 1.1);
        clickHint.setAttribute('color', '#3b82f6');
        clickHint.setAttribute('font', 'kelson');
        paintingContainer.appendChild(clickHint);

        this.hotspotsContainer.appendChild(paintingContainer);
      });
    }

    // --- GENERAR PARTÍCULAS PROCEDURALES (Optimizado: menos entidades) ---
    if (scene.particles && scene.particles !== "none") {
      this._generateParticlesOptimized(scene.particles);
    }
  }

  // Genera luces de camino reducidas (3 nodos en vez de 6 para optimización)
  _generatePathLightsOptimized(tX, tZ) {
    const steps = 4;
    for (let i = 1; i < steps; i++) {
      const ratio = i / steps;
      const pX = tX * ratio;
      const pZ = tZ * ratio;

      const pathNode = document.createElement('a-circle');
      pathNode.setAttribute('position', `${pX} 0.02 ${pZ}`);
      pathNode.setAttribute('radius', '0.04');
      pathNode.setAttribute('rotation', '-90 0 0');
      pathNode.setAttribute('material', 'color: #10b981; shader: flat; opacity: 0.1; transparent: true');
      
      pathNode.setAttribute('animation', {
        property: 'material.opacity',
        from: 0.1,
        to: 0.7,
        dur: 1000,
        delay: i * 200,
        loop: true,
        dir: 'alternate',
        easing: 'easeInOutSine'
      });

      this.hotspotsContainer.appendChild(pathNode);
    }
  }

  // Genera partículas 3D optimizadas (menos entidades, más eficiente)
  _generateParticlesOptimized(type) {
    let color = "#10b981"; 
    let count = 10; // Reducido de 20 para mejor rendimiento
    let shape = "box";

    if (type === "sparkles") {
      color = "#eab308"; 
      count = 8;
      shape = "sphere";
    } else if (type === "tech") {
      color = "#3b82f6"; 
      count = 6;
      shape = "box";
    }

    for (let i = 0; i < count; i++) {
      const particle = document.createElement(shape === "sphere" ? "a-sphere" : "a-box");
      
      const radius = 2 + Math.random() * 3.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = 0.2 + Math.random() * 2.8; 
      const z = radius * Math.cos(phi);

      particle.setAttribute('position', `${x} ${y} ${z}`);
      
      if (shape === "sphere") {
        particle.setAttribute('radius', '0.02');
      } else {
        particle.setAttribute('width', '0.04');
        particle.setAttribute('height', '0.01');
        particle.setAttribute('depth', '0.04');
      }

      particle.setAttribute('material', `color: ${color}; shader: flat; opacity: 0.5`);

      const endY = y + (type === "leaves" ? -1.2 - Math.random() : 0.6 + Math.random() * 0.4);
      
      particle.setAttribute('animation', {
        property: 'position',
        to: `${x} ${endY} ${z}`,
        dur: 6000 + Math.random() * 4000,
        loop: true,
        dir: type === "leaves" ? "normal" : "alternate",
        easing: 'linear'
      });

      this.particlesContainer.appendChild(particle);
    }
  }

  // --- SISTEMA DE ZOOM ---
  setupZoom() {
    window.addEventListener('wheel', (e) => {
      let fovAdjust = e.deltaY * 0.05;
      this.adjustFov(fovAdjust);
    }, { passive: true });

    document.getElementById('zoom-in-btn').addEventListener('click', () => {
      this.adjustFov(-5);
    });

    document.getElementById('zoom-out-btn').addEventListener('click', () => {
      this.adjustFov(5);
    });
  }

  adjustFov(adjustAmount) {
    this.currentFov += adjustAmount;
    this.currentFov = Math.max(30, Math.min(90, this.currentFov));
    this.camera.setAttribute('fov', this.currentFov);
    
    const zoomPercent = Math.round((80 / this.currentFov) * 100);
    document.getElementById('zoom-indicator').textContent = `${zoomPercent}%`;
  }

  // --- CONSTRUCCIÓN DE LA INTERFAZ HTML EN 2D ---
  buildHTMLSidebar() {
    const listContainer = document.querySelector('#sidebar-list');
    if (!listContainer) return;

    // Usar DocumentFragment para optimizar inserción masiva al DOM
    const fragment = document.createDocumentFragment();

    window.tourData.forEach((scene, index) => {
      const li = document.createElement('li');
      li.className = `sidebar-item ${index === 0 ? 'active' : ''}`;
      li.id = `item-${index}`;

      const indexSpan = document.createElement('span');
      indexSpan.className = 'item-index';
      indexSpan.textContent = String(index + 1).padStart(2, '0');

      const titleSpan = document.createElement('span');
      titleSpan.className = 'item-title';
      titleSpan.textContent = scene.title;

      li.appendChild(indexSpan);
      li.appendChild(titleSpan);

      li.addEventListener('click', () => {
        this.changeScene(index);
        this.toggleSidebar(false);
      });

      fragment.appendChild(li);
    });

    listContainer.innerHTML = '';
    listContainer.appendChild(fragment);
  }

  toggleSidebar(forceState = null) {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('menu-toggle');
    const isOpen = forceState !== null ? !forceState : sidebar.classList.contains('open');

    if (isOpen) {
      sidebar.classList.remove('open');
      toggleBtn.innerHTML = '☰';
    } else {
      sidebar.classList.add('open');
      toggleBtn.innerHTML = '✕';
    }
  }

  // Ampliar imagen de la pintura y añadir texto informativo institucional IES CINOC
  openPaintingModal(painting) {
    const modal = document.getElementById('info-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalIcon = document.getElementById('modal-icon');

    modalTitle.textContent = "IES CINOC — Memoria y Patrimonio Institucional";
    modalIcon.innerHTML = '🏛️';
    
    modalBody.innerHTML = `
      <div style="display: flex; flex-direction: row; gap: 1.5rem; width: 100%; align-items: center; justify-content: center; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 220px; display: flex; justify-content: center;">
          <img src="${painting.src}" style="width: 100%; max-height: 40vh; border-radius: 12px; object-fit: contain; border: 3px solid var(--primary-glow); box-shadow: 0 4px 15px rgba(0,0,0,0.3);" alt="Cuadro Institucional IES CINOC">
        </div>
        <div style="flex: 1.3; min-width: 250px; display: flex; flex-direction: column; gap: 0.8rem;">
          <h4 style="color: var(--primary-glow); font-weight: 700; font-size: 1.1rem; border-bottom: 2px solid rgba(16, 185, 129, 0.2); padding-bottom: 0.4rem; letter-spacing: 0.5px;">IES CINOC — PENSILVANIA, CALDAS</h4>
          <p style="color: var(--text-primary); font-size: 0.95rem; line-height: 1.6; font-weight: 300; text-align: justify; margin: 0;">
            ${painting.description}
          </p>
          <div style="font-size: 0.75rem; color: var(--text-secondary); font-style: italic; border-left: 3px solid var(--primary-glow); padding-left: 8px; margin-top: 5px;">
            Instituto de Educación Superior — Más de 40 años formando para la paz y el desarrollo regional.
          </div>
        </div>
      </div>
    `;

    modal.classList.add('open');
  }

  closeModal() {
    const modal = document.getElementById('info-modal');
    if (modal) modal.classList.remove('open');
  }

  updateUI(sceneId) {
    const scene = window.tourData[sceneId];
    const totalScenes = window.tourData.length;

    document.getElementById('current-scene-title').textContent = scene.title;
    document.getElementById('current-scene-index').textContent = `${sceneId + 1} / ${totalScenes}`;

    document.querySelectorAll('.sidebar-item').forEach(item => {
      item.classList.remove('active');
    });

    const activeItem = document.getElementById(`item-${sceneId}`);
    if (activeItem) {
      activeItem.classList.add('active');
      activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  setupAudio() {
    const audio = document.querySelector('#sonido-fondo');
    const playBtn = document.getElementById('audio-play-btn');
    const widget = document.getElementById('audio-widget');
    let isPlaying = false;

    if (!audio || !playBtn) return;

    playBtn.addEventListener('click', () => {
      if (!isPlaying) {
        audio.play().then(() => {
          isPlaying = true;
          playBtn.innerHTML = '⏸';
          widget.classList.add('playing');
          document.getElementById('audio-status').textContent = 'Música: ON';
        }).catch(err => {
          console.warn("Audio autoplay blocked:", err);
        });
      } else {
        audio.pause();
        isPlaying = false;
        playBtn.innerHTML = '▶';
        widget.classList.remove('playing');
        document.getElementById('audio-status').textContent = 'Música: OFF';
      }
    });
  }

  // Abrir el Inspector 3D nativo de A-Frame (Ctrl+Alt+I)
  openAFrameInspector() {
    const sceneEl = document.querySelector('a-scene');
    if (!sceneEl) return;
    
    // Método nativo de A-Frame para abrir el inspector
    if (sceneEl.components && sceneEl.components.inspector) {
      sceneEl.components.inspector.openInspector();
    } else {
      // Inyectar inspector si no está cargado
      const inspectorUrl = 'https://cdn.jsdelivr.net/gh/aframevr/aframe-inspector@master/dist/aframe-inspector.min.js';
      
      // Verificar si ya existe el script
      if (!document.querySelector(`script[src="${inspectorUrl}"]`)) {
        const script = document.createElement('script');
        script.src = inspectorUrl;
        script.onload = () => {
          console.log('A-Frame Inspector cargado.');
          setTimeout(() => {
            if (sceneEl.components && sceneEl.components.inspector) {
              sceneEl.components.inspector.openInspector();
            }
          }, 500);
        };
        document.head.appendChild(script);
      }
      
      console.log("Cargando Inspector 3D nativo de A-Frame...");
    }
  }
}

// Inicializar al cargar el DOM
window.addEventListener('DOMContentLoaded', () => {
  const sceneEl = document.querySelector('a-scene');
  
  if (sceneEl.hasLoaded) {
    initTour();
  } else {
    sceneEl.addEventListener('loaded', initTour);
  }
  
  function initTour() {
    window.tourManager = new TourManager();
    window.tourManager.init();
    
    document.getElementById('menu-toggle').addEventListener('click', () => {
      window.tourManager.toggleSidebar();
    });

    document.getElementById('close-sidebar').addEventListener('click', () => {
      window.tourManager.toggleSidebar(false);
    });

    document.getElementById('close-modal').addEventListener('click', () => {
      window.tourManager.closeModal();
    });

    document.getElementById('info-modal').addEventListener('click', (e) => {
      if (e.target.id === 'info-modal') {
        window.tourManager.closeModal();
      }
    });

    const openInspectorBtn = document.getElementById('open-inspector-btn');
    if (openInspectorBtn) {
      openInspectorBtn.addEventListener('click', () => {
        window.tourManager.openAFrameInspector();
        window.tourManager.toggleSidebar(false);
      });
    }

    // Atajos de teclado para la navegación rápida
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        const next = window.tourManager.currentSceneId + 1;
        if (next < window.tourData.length) {
          window.tourManager.changeScene(next);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        const prev = window.tourManager.currentSceneId - 1;
        if (prev >= 0) {
          window.tourManager.changeScene(prev);
        }
      }
    });
  }
});
