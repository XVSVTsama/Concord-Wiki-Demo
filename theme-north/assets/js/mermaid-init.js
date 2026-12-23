(() => {
  const nodes = Array.from(document.querySelectorAll('pre.mermaid'));
  if (!nodes.length || !window.mermaid) return;

  const root = document.documentElement;
  const sources = nodes.map((node) => node.textContent.trim());
  const heading = document.querySelector('h1');
  const label = heading ? heading.textContent.trim() : 'DNS';
  const language = (root.lang || 'zh').split('-')[0];
  const copy = {
    zh: {
      hint: '拖动平移 · 缩放 · 点击节点聚焦',
      hintTouch: '点击节点聚焦 · 全屏可平移缩放',
      hintDialog: '拖动或双指平移 · 滚动或双指缩放 · 点击节点聚焦',
      view: '解析流程图',
      dialog: '解析流程图交互视图',
      zoomIn: '放大',
      zoomOut: '缩小',
      fit: '全图',
      fullscreen: '全屏',
      close: '关闭',
    },
    en: {
      hint: 'Drag to pan · Zoom · Click a node to focus',
      hintTouch: 'Tap a node to focus · Full screen to pan and zoom',
      hintDialog: 'Drag or two-finger pan · Scroll or pinch to zoom · Click a node to focus',
      view: 'Resolution flow diagram',
      dialog: 'Interactive resolution flow diagram',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      fit: 'Fit all',
      fullscreen: 'Full screen',
      close: 'Close',
    },
    ru: {
      hint: 'Перетаскивайте · Масштабируйте · Нажмите узел для фокуса',
      hintTouch: 'Нажмите узел для фокуса · Во весь экран для масштаба и панорамы',
      hintDialog: 'Перетаскивайте · Масштабируйте · Нажмите узел для фокуса',
      view: 'Схема разрешения имён',
      dialog: 'Интерактивная схема разрешения имён',
      zoomIn: 'Увеличить',
      zoomOut: 'Уменьшить',
      fit: 'Весь холст',
      fullscreen: 'Во весь экран',
      close: 'Закрыть',
    },
  };
  const ui = copy[language] || copy.en;
  const coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
  nodes.forEach((node) => {
    node.setAttribute('aria-label', node.getAttribute('aria-label') || label);
  });

  let generation = 0;
  let queued = null;
  let dialog = null;
  let activeViewer = null;

  function vars() {
    const styles = getComputedStyle(root);
    const get = (name) => styles.getPropertyValue(name).trim();
    return {
      background: get('--bg'),
      primaryColor: get('--panel'),
      primaryTextColor: get('--fg'),
      primaryBorderColor: get('--gold'),
      lineColor: get('--muted'),
      secondaryColor: get('--panel-subtle'),
      tertiaryColor: get('--bg-elevated'),
      edgeLabelBackground: get('--bg-elevated'),
      textColor: get('--fg'),
      nodeBorder: get('--gold'),
      mainBkg: get('--panel'),
      nodeBkg: get('--panel'),
      clusterBkg: get('--bg-elevated'),
      clusterBorder: get('--edge-strong') || get('--gold'),
      defaultLinkColor: get('--muted'),
      titleColor: get('--fg'),
      fontFamily: get('--sans') || 'sans-serif',
      readerSize: get('--reader-size') || '16px',
    };
  }

  function config() {
    const themeVariables = vars();
    const installed = parseFloat(themeVariables.readerSize) || 16;
    delete themeVariables.readerSize;
    const scale = installed / 16;
    const round = (value) => Math.round(value * scale);
    themeVariables.fontSize = (14 * scale).toFixed(2) + 'px';
    return {
      startOnLoad: false,
      theme: 'base',
      themeVariables,
      fontFamily: themeVariables.fontFamily,
      flowchart: {
        htmlLabels: true,
        curve: 'basis',
        useMaxWidth: true,
        padding: round(12),
        wrappingWidth: round(230),
        nodeSpacing: round(28),
        rankSpacing: round(34),
      },
    };
  }

  function makeButton(text, aria, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'atlas-button';
    button.textContent = text;
    button.setAttribute('aria-label', aria);
    button.title = aria;
    button.addEventListener('click', handler);
    return button;
  }

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'atlas-dialog';
    dialog.setAttribute('aria-label', ui.dialog);
    dialog.addEventListener('close', () => {
      const viewer = activeViewer;
      activeViewer = null;
      if (viewer) viewer.leaveDialog();
    });
    document.body.appendChild(dialog);
    return dialog;
  }

  class AtlasViewer {
    constructor(pre) {
      this.pre = pre;
      this.natW = 0;
      this.natH = 0;
      this.scale = 1;
      this.x = 0;
      this.y = 0;
      this.focusId = null;
      this.outputs = [];
      this.pointers = new Map();
      this.pinch = null;
      this.drag = null;
      this.winMove = null;
      this.winUp = null;
      this.suppressUntil = 0;
      this.fitMode = 'width';
      this.currentView = null;
      this.dialogView = null;
      this.view = null;
      this.lastFocus = null;
      this.build();
      this.bindSvgEvents();
    }

    build() {
      const shell = document.createElement('div');
      shell.className = 'atlas';
      const bar = document.createElement('div');
      bar.className = 'atlas-bar';
      const hint = document.createElement('span');
      hint.className = 'atlas-hint';
      hint.textContent = coarse ? ui.hintTouch : ui.hint;
      const actions = document.createElement('div');
      actions.className = 'atlas-actions';
      actions.appendChild(makeButton('−', ui.zoomOut, () => this.zoomBy(0.8)));
      actions.appendChild(this.makeOutput());
      actions.appendChild(makeButton('+', ui.zoomIn, () => this.zoomBy(1.25)));
      actions.appendChild(makeButton(ui.fit, ui.fit, () => this.fitAll()));
      actions.appendChild(makeButton(ui.fullscreen, ui.fullscreen, () => this.openFullscreen()));
      bar.append(hint, actions);
      const view = document.createElement('div');
      view.className = 'atlas-view';
      view.tabIndex = 0;
      view.setAttribute('role', 'group');
      view.setAttribute('aria-label', ui.view);
      this.view = view;
      this.pre.parentNode.insertBefore(shell, this.pre);
      view.appendChild(this.pre);
      shell.append(bar, view);
      this.shell = shell;
      this.currentView = view;
      this.bindView(view, false);
      if (typeof ResizeObserver === 'function') {
        new ResizeObserver(() => this.onResize()).observe(view);
      }
      window.addEventListener('resize', () => {
        this.fitShell();
        this.onResize();
      });
      this.fitShell();
      requestAnimationFrame(() => this.fitShell());
    }

    fitShell() {
      const main = this.shell.closest('.document-main');
      const width = main ? main.clientWidth : this.shell.parentElement.clientWidth;
      if (width) this.shell.style.width = width + 'px';
    }

    makeOutput() {
      const output = document.createElement('output');
      output.className = 'atlas-zoom';
      output.setAttribute('aria-live', 'off');
      output.textContent = '100%';
      this.outputs.push(output);
      return output;
    }

    dialogBar() {
      const bar = document.createElement('div');
      bar.className = 'atlas-bar atlas-dialog-bar';
      const hint = document.createElement('span');
      hint.className = 'atlas-hint';
      hint.textContent = ui.hintDialog;
      const actions = document.createElement('div');
      actions.className = 'atlas-actions';
      actions.appendChild(makeButton('−', ui.zoomOut, () => this.zoomBy(0.8)));
      actions.appendChild(this.makeOutput());
      actions.appendChild(makeButton('+', ui.zoomIn, () => this.zoomBy(1.25)));
      actions.appendChild(makeButton(ui.fit, ui.fit, () => this.fitAll()));
      actions.appendChild(makeButton(ui.close, ui.close, () => this.closeFullscreen()));
      bar.append(hint, actions);
      return bar;
    }

    bindSvgEvents() {
      this.pre.addEventListener('click', (event) => {
        if (performance.now() < this.suppressUntil) return;
        const node = event.target && event.target.closest ? event.target.closest('g.node') : null;
        const pageTouch = coarse && this.currentView === this.view;
        if (node) {
          const id = node.getAttribute('data-id');
          if (!id) return;
          if (pageTouch) {
            this.focusId = id;
            this.applyFocus();
            this.openFullscreen();
          } else {
            this.toggleFocus(id);
          }
        } else if (pageTouch) {
          this.openFullscreen();
        } else if (this.focusId) {
          this.focusId = null;
          this.applyFocus();
        }
      });
      this.pre.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const node = event.target && event.target.closest ? event.target.closest('g.node') : null;
        if (!node) return;
        event.preventDefault();
        const id = node.getAttribute('data-id');
        if (id) this.toggleFocus(id);
      });
    }

    makeDialogView() {
      const view = document.createElement('div');
      view.className = 'atlas-view';
      view.tabIndex = 0;
      view.setAttribute('role', 'group');
      view.setAttribute('aria-label', ui.view);
      return view;
    }

    openFullscreen() {
      if (activeViewer) return;
      this.lastFocus = document.activeElement;
      ensureDialog();
      this.removeWindowDrag();
      this.pointers.clear();
      this.drag = null;
      this.pinch = null;
      const view = this.makeDialogView();
      this.dialogView = view;
      this.currentView = view;
      dialog.replaceChildren(this.dialogBar(), view);
      view.appendChild(this.pre);
      dialog.showModal();
      root.classList.add('atlas-modal-open');
      activeViewer = this;
      this.bindView(view, true);
      requestAnimationFrame(() => {
        if (this.currentView !== view) return;
        this.setNatural();
        this.fitReadable();
      });
    }

    closeFullscreen() {
      if (dialog && dialog.open) dialog.close();
    }

    leaveDialog() {
      if (this.dialogView) {
        this.view.appendChild(this.pre);
      }
      this.dialogView = null;
      this.currentView = this.view;
      this.removeWindowDrag();
      this.pointers.clear();
      this.drag = null;
      this.pinch = null;
      root.classList.remove('atlas-modal-open');
      requestAnimationFrame(() => {
        if (this.currentView !== this.view) return;
        this.setNatural();
        this.fitWidth();
      });
      if (this.lastFocus && typeof this.lastFocus.focus === 'function') {
        this.lastFocus.focus();
      }
    }

    bindView(view, allowTouch) {
      view.addEventListener('wheel', (event) => {
        if (!allowTouch && !(event.ctrlKey || event.metaKey)) return;
        event.preventDefault();
        const rect = view.getBoundingClientRect();
        this.zoomAt(event.deltaY < 0 ? 1.12 : 0.89, event.clientX - rect.left, event.clientY - rect.top);
      }, { passive: false });
      view.addEventListener('pointerdown', (event) => {
        if (!this.natW) return;
        if (!allowTouch && event.pointerType !== 'mouse') return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (this.pointers.size === 1) {
          this.drag = {
            id: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            lastX: event.clientX,
            lastY: event.clientY,
            moved: false,
          };
          this.pinch = null;
        } else if (this.pointers.size === 2) {
          this.drag = null;
          this.startPinch();
        } else if (this.pointers.size > 2) {
          this.startPinch();
        }
        this.ensureWindowDrag();
        view.classList.add('is-panning');
      });
    }

    ensureWindowDrag() {
      if (this.winMove) return;
      this.winMove = (event) => this.onPointerMove(event);
      this.winUp = (event) => this.onPointerEnd(event);
      window.addEventListener('pointermove', this.winMove, { passive: false });
      window.addEventListener('pointerup', this.winUp);
      window.addEventListener('pointercancel', this.winUp);
    }

    removeWindowDrag() {
      if (!this.winMove) return;
      window.removeEventListener('pointermove', this.winMove);
      window.removeEventListener('pointerup', this.winUp);
      window.removeEventListener('pointercancel', this.winUp);
      this.winMove = null;
      this.winUp = null;
      if (this.currentView) this.currentView.classList.remove('is-panning');
    }

    startPinch() {
      const points = Array.from(this.pointers.values()).slice(0, 2);
      if (points.length < 2 || !this.currentView) return;
      const rect = this.currentView.getBoundingClientRect();
      const one = { x: points[0].x - rect.left, y: points[0].y - rect.top };
      const two = { x: points[1].x - rect.left, y: points[1].y - rect.top };
      this.pinch = {
        dist: Math.max(1, Math.hypot(two.x - one.x, two.y - one.y)),
        center: { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2 },
        scale: this.scale,
        x: this.x,
        y: this.y,
      };
    }

    onPointerMove(event) {
      if (!this.pointers.has(event.pointerId)) return;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (this.pointers.size >= 2) {
        if (!this.pinch) this.startPinch();
        if (!this.pinch || !this.currentView) return;
        const points = Array.from(this.pointers.values()).slice(0, 2);
        const rect = this.currentView.getBoundingClientRect();
        const one = { x: points[0].x - rect.left, y: points[0].y - rect.top };
        const two = { x: points[1].x - rect.left, y: points[1].y - rect.top };
        const distance = Math.max(1, Math.hypot(two.x - one.x, two.y - one.y));
        const center = { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2 };
        const factor = distance / this.pinch.dist;
        const scale = Math.min(4, Math.max(this.minScale(), this.pinch.scale * factor));
        const worldX = (this.pinch.center.x - this.pinch.x) / this.pinch.scale;
        const worldY = (this.pinch.center.y - this.pinch.y) / this.pinch.scale;
        this.scale = scale;
        this.x = center.x - worldX * scale;
        this.y = center.y - worldY * scale;
        this.fitMode = null;
        this.suppressUntil = performance.now() + 200;
        this.clamp();
        this.apply();
        event.preventDefault();
        return;
      }
      const drag = this.drag;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4) {
        drag.moved = true;
      }
      if (!drag.moved) return;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      this.x += dx;
      this.y += dy;
      this.fitMode = null;
      this.suppressUntil = performance.now() + 200;
      this.clamp();
      this.apply();
      event.preventDefault();
    }

    onPointerEnd(event) {
      if (!this.pointers.has(event.pointerId)) return;
      this.pointers.delete(event.pointerId);
      const drag = this.drag;
      if (drag && drag.id === event.pointerId && drag.moved) {
        this.suppressUntil = performance.now() + 200;
      }
      if (this.pointers.size === 0) {
        this.removeWindowDrag();
        this.drag = null;
        this.pinch = null;
        if (this.currentView) this.currentView.classList.remove('is-panning');
      } else if (this.pointers.size === 1) {
        const rest = Array.from(this.pointers.entries())[0];
        this.pinch = null;
        this.drag = {
          id: rest[0],
          startX: rest[1].x,
          startY: rest[1].y,
          lastX: rest[1].x,
          lastY: rest[1].y,
          moved: true,
        };
      } else {
        this.drag = null;
        this.startPinch();
      }
    }

    setNatural() {
      const svg = this.pre.querySelector('svg');
      if (!svg) return false;
      const box = svg.viewBox && svg.viewBox.baseVal;
      const width = box && box.width ? box.width : svg.getBoundingClientRect().width;
      const height = box && box.height ? box.height : svg.getBoundingClientRect().height;
      if (!width || !height) return false;
      this.natW = width;
      this.natH = height;
      svg.style.maxWidth = 'none';
      svg.style.width = width + 'px';
      svg.style.height = height + 'px';
      svg.querySelectorAll('g.node').forEach((node) => {
        if (!node.getAttribute('data-id')) return;
        node.setAttribute('tabindex', '0');
        node.setAttribute('role', 'button');
        if (!node.getAttribute('aria-label')) {
          const parts = Array.from(node.querySelectorAll('tspan')).map((line) => line.textContent.trim()).filter(Boolean);
          node.setAttribute('aria-label', parts.length ? parts.join(' · ') : (node.textContent || '').trim());
        }
      });
      return true;
    }

    toggleFocus(id) {
      this.focusId = this.focusId === id ? null : id;
      this.applyFocus();
    }

    applyFocus() {
      const svg = this.pre.querySelector('svg');
      if (!svg) return;
      svg.classList.remove('atlas-focus');
      svg.querySelectorAll('.is-focus, .is-neighbor, .is-active').forEach((element) => {
        element.classList.remove('is-focus', 'is-neighbor', 'is-active');
      });
      if (!this.focusId) return;
      let selected = null;
      svg.querySelectorAll('g.node').forEach((node) => {
        if (node.getAttribute('data-id') === this.focusId) selected = node;
      });
      if (!selected) {
        this.focusId = null;
        return;
      }
      svg.classList.add('atlas-focus');
      selected.classList.add('is-focus');
      const neighbors = {};
      const edgeIds = {};
      svg.querySelectorAll('g.edge').forEach((edge) => {
        const ast = edge.getAttribute('data-ast') || '';
        if (ast.indexOf('e:') !== 0) return;
        const body = ast.slice(2);
        const at = body.indexOf('>');
        if (at < 0) return;
        const from = body.slice(0, at);
        const to = body.slice(at + 1);
        if (from !== this.focusId && to !== this.focusId) return;
        const edgeId = edge.getAttribute('data-id');
        if (edgeId) edgeIds[edgeId] = true;
        neighbors[from === this.focusId ? to : from] = true;
        edge.classList.add('is-active');
      });
      svg.querySelectorAll('g.node').forEach((node) => {
        const id = node.getAttribute('data-id');
        if (id && neighbors[id]) node.classList.add('is-neighbor');
      });
      svg.querySelectorAll('g.edgeLabel').forEach((element) => {
        const id = element.getAttribute('data-id');
        if (id && edgeIds[id]) element.classList.add('is-active');
      });
    }

    minScale() {
      if (!this.currentView || !this.natW || !this.natH) return 0.1;
      return Math.min(this.currentView.clientWidth / this.natW, this.currentView.clientHeight / this.natH);
    }

    clamp() {
      if (!this.currentView || !this.natW) return;
      const vw = this.currentView.clientWidth;
      const vh = this.currentView.clientHeight;
      const sw = this.natW * this.scale;
      const sh = this.natH * this.scale;
      if (sw <= vw) this.x = (vw - sw) / 2;
      else this.x = Math.min(0, Math.max(vw - sw, this.x));
      if (sh <= vh) this.y = (vh - sh) / 2;
      else this.y = Math.min(0, Math.max(vh - sh, this.y));
    }

    apply() {
      this.pre.style.transform = 'translate(' + this.x + 'px,' + this.y + 'px) scale(' + this.scale + ')';
      this.updateOutputs();
    }

    updateOutputs() {
      this.outputs = this.outputs.filter((output) => output.isConnected);
      const value = Math.round(this.scale * 100) + '%';
      this.outputs.forEach((output) => {
        if (output.textContent !== value) output.textContent = value;
      });
    }

    fitWidth() {
      if (!this.currentView || !this.natW) return;
      const vw = this.currentView.clientWidth;
      const vh = this.currentView.clientHeight;
      if (!vw || !vh) return;
      this.scale = vw / this.natW;
      this.x = 0;
      this.y = 0;
      this.fitMode = 'width';
      this.clamp();
      this.apply();
    }

    fitReadable() {
      if (!this.currentView || !this.natW) return;
      const vw = this.currentView.clientWidth;
      const vh = this.currentView.clientHeight;
      if (!vw || !vh) return;
      const widthFit = vw / this.natW;
      this.scale = Math.min(Math.max(widthFit, 0.85), 1.5);
      this.x = (vw - this.natW * this.scale) / 2;
      this.y = 0;
      this.fitMode = 'readable';
      this.clamp();
      this.apply();
    }

    fitAll() {
      if (!this.currentView || !this.natW) return;
      const vw = this.currentView.clientWidth;
      const vh = this.currentView.clientHeight;
      if (!vw || !vh) return;
      this.scale = Math.min(vw / this.natW, vh / this.natH);
      this.x = (vw - this.natW * this.scale) / 2;
      this.y = (vh - this.natH * this.scale) / 2;
      this.fitMode = 'all';
      this.clamp();
      this.apply();
    }

    zoomBy(factor) {
      if (!this.currentView) return;
      this.zoomAt(factor, this.currentView.clientWidth / 2, this.currentView.clientHeight / 2);
    }

    zoomAt(factor, cx, cy) {
      if (!this.natW) return;
      const next = Math.min(4, Math.max(this.minScale(), this.scale * factor));
      if (next === this.scale) return;
      const ratio = next / this.scale;
      this.x = cx - (cx - this.x) * ratio;
      this.y = cy - (cy - this.y) * ratio;
      this.scale = next;
      this.fitMode = null;
      this.clamp();
      this.apply();
    }

    onResize() {
      if (!this.natW || !this.currentView) return;
      if (this.fitMode === 'width') this.fitWidth();
      else if (this.fitMode === 'readable') this.fitReadable();
      else if (this.fitMode === 'all') this.fitAll();
      else {
        this.clamp();
        this.apply();
      }
    }

    sync() {
      if (!this.setNatural()) return;
      this.applyFocus();
      if (this.currentView === this.dialogView) this.fitReadable();
      else this.fitWidth();
    }
  }

  const viewers = nodes.map((node) => new AtlasViewer(node));

  async function render() {
    const current = ++generation;
    nodes.forEach((node, index) => {
      node.removeAttribute('data-processed');
      node.textContent = sources[index];
      node.setAttribute('aria-busy', 'true');
    });
    try {
      mermaid.initialize(config());
      await mermaid.run({ nodes });
    } catch (error) {
      console.error('[mermaid] render failed', error);
    }
    if (current === generation) {
      nodes.forEach((node) => {
        node.removeAttribute('aria-busy');
      });
      viewers.forEach((viewer) => viewer.sync());
    }
  }

  function schedule() {
    if (queued !== null) clearTimeout(queued);
    queued = setTimeout(() => {
      queued = null;
      render();
    }, 80);
  }

  render();
  new MutationObserver(schedule).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-tone', 'data-reader-mode', 'data-density'],
  });
  document.addEventListener('concord:theme', schedule);
  document.addEventListener('concord:reader', schedule);
})();