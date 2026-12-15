import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, NgZone, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import type * as BlocklyTypes from 'blockly';

type NodeTab = { id: number; name: string; kind: string };
type BlockCategory = { name: string };
type ToolboxBlock = { type: string; searchTerms: string[] };
type PaletteId = 'forest' | 'emerald' | 'ocean' | 'cobalt' | 'slate' | 'light';
type ColorPalette = { id: PaletteId; name: string; swatches: [string, string, string] };

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements AfterViewInit, OnDestroy {
  @ViewChild('blocklyHost') blocklyHost!: ElementRef<HTMLDivElement>;
  @ViewChild('studioLayout') studioLayout!: ElementRef<HTMLElement>;
  nodes: NodeTab[] = [
    { id: 1, name: 'control_turtle', kind: 'Python' },
    { id: 2, name: 'sensor_node', kind: 'Python' },
    { id: 3, name: 'motion_planner', kind: 'Python' }
  ];
  categories: BlockCategory[] = [{ name: 'Turtlesim' }];
  activeNode = 1;
  selectedCategory = 'Turtlesim';
  blockCount = 0;
  showCode = false;
  showAi = false;
  showSettings = false;
  selectedPalette: PaletteId = 'forest';
  readonly colorPalettes: ColorPalette[] = [
    { id: 'forest', name: 'Verde Oscuro', swatches: ['#111d19', '#536f5b', '#93b89e'] },
    { id: 'emerald', name: 'Verde Claro', swatches: ['#bdd0c4', '#9bb3a4', '#466654'] },
    { id: 'ocean', name: 'Azul Oscuro', swatches: ['#131b20', '#415d6b', '#9cb4c2'] },
    { id: 'cobalt', name: 'Azul Claro', swatches: ['#bcc9d9', '#9aaac0', '#455b78'] },
    { id: 'slate', name: 'Gris Pizarra', swatches: ['#181a1f', '#555e70', '#a6b0c2'] },
    { id: 'light', name: 'Blanco Sobrio', swatches: ['#f6f7f8', '#d1d5db', '#4b5563'] }
  ];
  aiProvider: 'gemini' | 'ollama' = 'gemini';
  aiApiKey = '';
  ollamaUrl = 'http://127.0.0.1:11434';
  ollamaModel = 'qwen2.5-coder:7b';
  aiPrompt = '';
  aiResponse = '';
  aiError = '';
  aiLoading = false;
  generatedCode = '# Arrastra bloques al espacio de trabajo para generar código Python.';
  private nextNodeId = 4;
  private workspace?: BlocklyTypes.WorkspaceSvg;
  private Blockly?: typeof import('blockly');
  private pythonGenerator?: typeof import('blockly/python').pythonGenerator;
  private blocksRegistered = false;
  private mountVersion = 0;
  private searchQuery = '';
  private readonly workspaceXml = new Map<number, string>();
  private resizingPanel = false;

  private readonly resizePanel = (event: PointerEvent): void => {
    if (!this.resizingPanel || !this.studioLayout) return;
    const layout = this.studioLayout.nativeElement;
    const bounds = layout.getBoundingClientRect();
    const toolboxWidth = layout.querySelector<HTMLElement>('.toolbox')?.getBoundingClientRect().width ?? 0;
    const rightWidth = Math.max(280, Math.min(bounds.width - toolboxWidth - 470, bounds.right - event.clientX));
    layout.style.setProperty('--right-rail-width', `${rightWidth}px`);
    if (this.workspace && this.Blockly) {
      this.Blockly.svgResize(this.workspace);
    }
  };

  private readonly stopPanelResize = (): void => {
    this.resizingPanel = false;
    document.body.classList.remove('is-resizing-panel');
    window.removeEventListener('pointermove', this.resizePanel);
    window.removeEventListener('pointerup', this.stopPanelResize);
  };

  private readonly turtleBlocks: ToolboxBlock[] = [
    { type: 'ros2_move_turtle', searchTerms: ['mover', 'tortuga', 'movimiento', 'velocidad', 'giro', 'linear', 'angular', 'twist'] },
    { type: 'ros2_set_turtle_pen', searchTerms: ['pluma', 'color', 'rgb', 'tortuga', 'pen'] },
    { type: 'ros2_spawn_turtle', searchTerms: ['crear', 'nueva', 'tortuga', 'spawn', 'nombre'] }
  ];

  private get toolbox(): BlocklyTypes.utils.toolbox.ToolboxInfo {
    const query = this.searchQuery.trim().toLocaleLowerCase('es');
    const queryTerms = query.split(/\s+/).filter(Boolean);
    const contents = this.turtleBlocks
      .filter((block) => queryTerms.every((queryTerm) => block.searchTerms.some((term) => term.includes(queryTerm))))
      .map((block) => ({ kind: 'block' as const, type: block.type }));
    return {
      kind: 'categoryToolbox',
      contents: [{ kind: 'category', name: 'Turtlesim', colour: this.brandToken('--brand-green-action', '#536f5b'), contents }]
    };
  }

  constructor(
    @Inject(PLATFORM_ID) private readonly platformId: object,
    private readonly ngZone: NgZone,
    private readonly changeDetector: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadSettings();
      void this.mountWorkspace();
    }
  }

  ngOnDestroy(): void {
    this.stopPanelResize();
    this.saveCurrentWorkspace();
    this.workspace?.dispose();
  }

  startPanelResize(event: PointerEvent): void {
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.resizingPanel = true;
    document.body.classList.add('is-resizing-panel');
    window.addEventListener('pointermove', this.resizePanel);
    window.addEventListener('pointerup', this.stopPanelResize);
  }

  get activeNodeName(): string {
    return this.nodes.find((node) => node.id === this.activeNode)?.name ?? 'nuevo_nodo';
  }

  selectNode(id: number): void {
    if (id === this.activeNode) return;
    this.saveCurrentWorkspace();
    this.workspace?.dispose();
    this.workspace = undefined;
    this.activeNode = id;
    this.mountWorkspace();
  }

  selectCategory(name: string): void {
    this.selectedCategory = name;
    this.selectToolboxCategory(name);
  }

  filterBlocks(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    if (!this.workspace) return;
    this.workspace.updateToolbox(this.toolbox);
    requestAnimationFrame(() => this.selectToolboxCategory('Turtlesim'));
  }

  addNode(): void {
    const id = this.nextNodeId++;
    this.nodes = [...this.nodes, { id, name: `nuevo_nodo_${id - 3}`, kind: 'Python' }];
    this.selectNode(id);
  }

  closeNode(event: MouseEvent, id: number): void {
    event.stopPropagation();
    if (this.nodes.length === 1) return;
    const closingIndex = this.nodes.findIndex((node) => node.id === id);
    if (this.activeNode === id) {
      this.saveCurrentWorkspace();
      this.workspace?.dispose();
      this.workspace = undefined;
    }
    this.nodes = this.nodes.filter((node) => node.id !== id);
    this.workspaceXml.delete(id);
    if (this.activeNode === id) {
      const nextNode = this.nodes[Math.min(closingIndex, this.nodes.length - 1)];
      this.activeNode = nextNode.id;
      this.mountWorkspace();
    }
  }

  undo(): void { this.workspace?.undo(false); }
  redo(): void { this.workspace?.undo(true); }
  zoomIn(): void { this.workspace?.zoomCenter(1); }
  zoomOut(): void { this.workspace?.zoomCenter(-1); }
  fitWorkspace(): void { this.workspace?.zoomToFit(); }
  toggleCode(): void {
    this.showCode = !this.showCode;
    if (this.showCode) this.showAi = false;
  }

  toggleAi(): void {
    this.showAi = !this.showAi;
    if (this.showAi) {
      this.showCode = false;
      this.showSettings = false;
    }
  }

  toggleSettings(): void {
    this.showSettings = !this.showSettings;
  }

  selectPalette(paletteId: PaletteId): void {
    this.selectedPalette = paletteId;
    this.applyPalette(paletteId);
    this.saveSettings();
  }

  onAiProviderChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.aiProvider = value === 'ollama' ? 'ollama' : 'gemini';
    this.aiError = '';
    this.saveSettings();
  }

  onAiApiKeyInput(event: Event): void {
    this.aiApiKey = (event.target as HTMLInputElement).value;
    this.saveSettings();
  }

  onOllamaUrlInput(event: Event): void {
    this.ollamaUrl = (event.target as HTMLInputElement).value;
    this.saveSettings();
  }

  onOllamaModelInput(event: Event): void {
    this.ollamaModel = (event.target as HTMLInputElement).value;
    this.saveSettings();
  }

  private applyPalette(paletteId: PaletteId): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (paletteId === 'forest') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', paletteId);
    }
  }

  private loadSettings(): void {
    try {
      const raw = localStorage.getItem('rosblocks.settings');
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<{
        palette: PaletteId;
        aiProvider: 'gemini' | 'ollama';
        aiApiKey: string;
        ollamaUrl: string;
        ollamaModel: string;
      }>;
      if (parsed.palette && this.colorPalettes.some((p) => p.id === parsed.palette)) {
        this.selectedPalette = parsed.palette;
        this.applyPalette(parsed.palette);
      }
      if (parsed.aiProvider === 'gemini' || parsed.aiProvider === 'ollama') {
        this.aiProvider = parsed.aiProvider;
      }
      if (typeof parsed.aiApiKey === 'string') this.aiApiKey = parsed.aiApiKey;
      if (typeof parsed.ollamaUrl === 'string' && parsed.ollamaUrl.trim()) this.ollamaUrl = parsed.ollamaUrl;
      if (typeof parsed.ollamaModel === 'string' && parsed.ollamaModel.trim()) this.ollamaModel = parsed.ollamaModel;
    } catch {
      // Ignore malformed localStorage data
    }
  }

  private saveSettings(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(
        'rosblocks.settings',
        JSON.stringify({
          palette: this.selectedPalette,
          aiProvider: this.aiProvider,
          aiApiKey: this.aiApiKey,
          ollamaUrl: this.ollamaUrl,
          ollamaModel: this.ollamaModel
        })
      );
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  onAiPromptInput(event: Event): void {
    this.aiPrompt = (event.target as HTMLTextAreaElement).value;
  }

  get canSubmitAi(): boolean {
    if (this.aiLoading || !this.aiPrompt.trim()) return false;
    if (this.aiProvider === 'ollama') {
      return !!this.ollamaUrl.trim() && !!this.ollamaModel.trim();
    }
    return !!this.aiApiKey.trim();
  }

  async askAiAssistant(): Promise<void> {
    const apiKey = this.aiApiKey.trim();
    const question = this.aiPrompt.trim();
    if (!this.canSubmitAi) return;

    this.aiLoading = true;
    this.aiError = '';
    this.aiResponse = '';

    const blockDefinitions = JSON.stringify(
      [
        { type: 'ros2_move_turtle', fields: { SPEED: 'number (-10..10)', TURN: 'number (-6.28..6.28)' } },
        { type: 'ros2_set_turtle_pen', fields: { RED: 'number (0..255)', GREEN: 'number (0..255)', BLUE: 'number (0..255)' } },
        { type: 'ros2_spawn_turtle', fields: { NAME: 'string' } }
      ],
      null,
      2
    );
    const currentNodeXml = this.workspace && this.Blockly
      ? this.Blockly.Xml.domToText(this.Blockly.Xml.workspaceToDom(this.workspace))
      : '<xml></xml>';

    const prompt = [
      'Eres un asistente experto en ROS 2 Humble, Turtlesim y Blockly.',
      'Usa la definición de los bloques disponibles y los bloques actuales del nodo para responder generando el nuevo código Python solicitado.',
      'Además, incluye al final un bloque XML válido de Blockly (<xml xmlns="https://developers.google.com/blockly/xml">...</xml>) usando únicamente los tipos de bloques disponibles.',
      '',
      '### Definición de bloques disponibles:',
      blockDefinitions,
      '',
      `### Bloques del nodo actual (${this.activeNodeName}) en XML:`,
      currentNodeXml,
      '',
      '### Código Python actual del nodo:',
      this.generatedCode || '# (vacío)',
      '',
      '### Solicitud del usuario:',
      question
    ].join('\n');

    try {
      if (this.aiProvider === 'ollama') {
        const baseUrl = this.ollamaUrl.trim().replace(/\/+$/, '');
        const endpoint = `${baseUrl}/api/generate`;
        console.info('[AI Assistant] Conectando con Ollama:', { endpoint, model: this.ollamaModel.trim(), status: 'enviando' });
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: this.ollamaModel.trim(),
            prompt,
            stream: false
          })
        });
        console.info('[AI Assistant] Respuesta de Ollama:', { ok: response.ok, status: response.status, statusText: response.statusText });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || `Error HTTP ${response.status}`);
        }
        const text = typeof data?.response === 'string' ? data.response.trim() : '';
        this.aiResponse = text || 'La AI no devolvió contenido.';
        console.info('[AI Assistant] Conversación completada con Ollama:', { status: 'completado', hasContent: !!text });
      } else {
        console.info('[AI Assistant] Conectando con Gemini:', { model: 'gemini-2.5-flash', status: 'enviando' });
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }]
            })
          }
        );
        console.info('[AI Assistant] Respuesta de Gemini:', { ok: response.ok, status: response.status, statusText: response.statusText });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error?.message || `Error HTTP ${response.status}`);
        }
        const text = data?.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text ?? '')
          .join('')
          .trim();
        this.aiResponse = text || 'La AI no devolvió contenido.';
        console.info('[AI Assistant] Conversación completada con Gemini:', { status: 'completado', hasContent: !!text });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al consultar la AI.';
      console.error('[AI Assistant] Error de comunicación:', { provider: this.aiProvider, status: 'error', message });
      this.aiError = message;
    } finally {
      this.aiLoading = false;
      console.info('[AI Assistant] Estado final:', { provider: this.aiProvider, loading: this.aiLoading });
    }
  }

  get hasAiBlocks(): boolean {
    return !!this.extractBlocklyXml(this.aiResponse);
  }

  applyAiBlocks(): void {
    const xml = this.extractBlocklyXml(this.aiResponse);
    if (!xml || !this.workspace || !this.Blockly) return;

    try {
      const dom = this.Blockly.utils.xml.textToDom(xml);
      this.workspace.clear();
      this.Blockly.Xml.domToWorkspace(dom, this.workspace);
      this.aiError = '';
      console.info('[AI Assistant] Bloques aplicados al nodo:', { node: this.activeNodeName });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'El XML generado no es válido para Blockly.';
      this.aiError = `No se pudieron aplicar los bloques: ${message}`;
      console.error('[AI Assistant] Error al aplicar bloques:', err);
    }
  }

  private extractBlocklyXml(text: string): string | null {
    if (!text) return null;
    const match = text.match(/<xml[\s\S]*?<\/xml>/i);
    return match ? match[0] : null;
  }

  private async mountWorkspace(): Promise<void> {
    if (!this.blocklyHost) return;
    const version = ++this.mountVersion;
    const [blockly, , python] = await Promise.all([import('blockly'), import('blockly/blocks'), import('blockly/python')]);
    if (version !== this.mountVersion || !isPlatformBrowser(this.platformId)) return;
    this.Blockly = blockly;
    this.pythonGenerator = python.pythonGenerator;
    if (!this.blocksRegistered) {
      this.registerRosBlocks();
      this.blocksRegistered = true;
    }
    const Blockly = this.Blockly;
    this.workspace = Blockly.inject(this.blocklyHost.nativeElement, {
      toolbox: this.toolbox,
      renderer: 'zelos',
      theme: Blockly.Theme.defineTheme('rosHumble', {
        name: 'rosHumble',
        base: Blockly.Themes.Classic,
        componentStyles: {
          workspaceBackgroundColour: this.brandToken('--brand-canvas', '#101915'),
          toolboxBackgroundColour: this.brandToken('--brand-toolbox', '#1b2923'),
          toolboxForegroundColour: this.brandToken('--brand-text', '#f0f4f0'),
          flyoutBackgroundColour: this.brandToken('--brand-surface', '#22332b'),
          flyoutForegroundColour: this.brandToken('--brand-text', '#f0f4f0'),
          flyoutOpacity: 1,
          scrollbarColour: this.brandToken('--brand-border-soft', '#45574c'),
          insertionMarkerColour: this.brandToken('--brand-focus', '#d8e7dc'),
          insertionMarkerOpacity: 0.3,
          cursorColour: this.brandToken('--brand-focus', '#d8e7dc')
        }
      }),
      toolboxPosition: 'start',
      trashcan: true,
      sounds: false,
      grid: { spacing: 22, length: 2, colour: this.brandToken('--brand-border-soft', '#45574c'), snap: false },
      zoom: { controls: false, wheel: true, startScale: 1, maxScale: 2, minScale: 0.45, scaleSpeed: 1.1 },
      move: { scrollbars: true, drag: true, wheel: true }
    });
    const savedXml = this.workspaceXml.get(this.activeNode);
    if (savedXml) {
      const dom = Blockly.utils.xml.textToDom(savedXml);
      Blockly.Xml.domToWorkspace(dom, this.workspace);
    }
    this.workspace.addChangeListener(() => {
      this.ngZone.run(() => this.refreshWorkspaceStatus());
    });
    this.refreshWorkspaceStatus();
    requestAnimationFrame(() => {
      if (this.workspace) Blockly.svgResize(this.workspace);
      this.selectToolboxCategory(this.selectedCategory);
    });
  }

  private selectToolboxCategory(name: string): void {
    const toolbox = this.workspace?.getToolbox();
    if (!toolbox) return;
    const items = (toolbox as unknown as { getToolboxItems?: () => Array<{ getName?: () => string }> }).getToolboxItems?.() ?? [];
    const index = items.findIndex((item) => {
      const getName = item.getName;
      return typeof getName === 'function' && getName.call(item) === name;
    });
    if (index >= 0) toolbox.selectItemByPosition(index);
  }

  private brandToken(name: string, fallback: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }

  private saveCurrentWorkspace(): void {
    if (!this.workspace || !this.Blockly) return;
    this.workspaceXml.set(this.activeNode, this.Blockly.Xml.domToText(this.Blockly.Xml.workspaceToDom(this.workspace)));
  }

  private refreshWorkspaceStatus(): void {
    if (!this.workspace) return;
    this.blockCount = this.workspace.getAllBlocks(false).length;
    this.generatedCode = this.pythonGenerator?.workspaceToCode(this.workspace) || '# Este nodo todavía no contiene bloques.';
    this.changeDetector.markForCheck();
  }

  private registerRosBlocks(): void {
    const Blockly = this.Blockly!;
    const pythonGenerator = this.pythonGenerator!;
    const blockColor = this.brandToken('--brand-green-action', '#536f5b');
    const statementBlock = (label: string, field: string, initial: string, colour: string | number) => ({
      init(this: BlocklyTypes.Block) {
        this.appendDummyInput().appendField(label).appendField(new Blockly.FieldTextInput(initial), field);
        this.setPreviousStatement(true);
        this.setNextStatement(true);
        this.setColour(colour);
        this.setTooltip('Bloque ROS 2 listo para configurar en el nodo.');
      }
    });
    Blockly.Blocks['ros2_move_turtle'] = {
      init() {
        this.appendDummyInput().appendField('Mover tortuga').appendField(new Blockly.FieldNumber(1, -10, 10), 'SPEED').appendField('m/s, girar').appendField(new Blockly.FieldNumber(0, -6.28, 6.28), 'TURN').appendField('rad/s');
        this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(blockColor); this.setTooltip('Configura un movimiento para turtlesim.');
      }
    };
    Blockly.Blocks['ros2_set_turtle_pen'] = {
      init() {
        this.appendDummyInput().appendField('Cambiar pluma a RGB').appendField(new Blockly.FieldNumber(40, 0, 255), 'RED').appendField(new Blockly.FieldNumber(150, 0, 255), 'GREEN').appendField(new Blockly.FieldNumber(230, 0, 255), 'BLUE');
        this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(blockColor); this.setTooltip('Ajusta el color de la pluma de turtlesim.');
      }
    };
    Blockly.Blocks['ros2_spawn_turtle'] = statementBlock('Crear tortuga llamada', 'NAME', 'turtle2', blockColor);

    pythonGenerator.forBlock['ros2_move_turtle'] = (block) => `move_turtle(linear_x=${block.getFieldValue('SPEED')}, angular_z=${block.getFieldValue('TURN')})\n`;
    pythonGenerator.forBlock['ros2_set_turtle_pen'] = (block) => `set_turtle_pen(r=${block.getFieldValue('RED')}, g=${block.getFieldValue('GREEN')}, b=${block.getFieldValue('BLUE')})\n`;
    pythonGenerator.forBlock['ros2_spawn_turtle'] = (block) => `spawn_turtle(${JSON.stringify(block.getFieldValue('NAME'))})\n`;
  }
}
