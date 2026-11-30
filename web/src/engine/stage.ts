/**
 * The artwork canvas. It fills whatever space the layout gives it (beside the explanation panel,
 * or the whole screen when the panel is hidden). One canvas pixel is one CSS pixel, because
 * several scenes count real pixels.
 */
export class Stage {
  readonly ctx: CanvasRenderingContext2D;
  width = 1;
  height = 1;
  private listeners: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.fit();
    new ResizeObserver(() => { if (this.fit()) this.listeners.forEach((fn) => fn()); }).observe(canvas);
  }

  onResize(fn: () => void) { this.listeners.push(fn); }

  clear(color: string) { this.ctx.fillStyle = color; this.ctx.fillRect(0, 0, this.width, this.height); }

  private fit(): boolean {
    const w = Math.max(1, Math.floor(this.canvas.clientWidth)), h = Math.max(1, Math.floor(this.canvas.clientHeight));
    if (w === this.width && h === this.height) return false;
    this.width = this.canvas.width = w;
    this.height = this.canvas.height = h;
    return true;
  }
}
