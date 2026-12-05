import { createDrawing, getAllDrawings } from '@/db/drawing-storage';
import { Shapes, TEdgeType, TStrokeStyle } from './types';
import { Tshape } from './types';

export class LocalGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private existingShapes: Shapes[];
  private history: Shapes[];
  private shapeCount: number;
  private maxHistory: number;
  private strokeColor: { current: string };
  private strokeWidth: { current: number };
  private strokeStyle: { current: TStrokeStyle };
  private edgeType: {current: TEdgeType};
  private shapeKind: { current: Tshape };
  private clicked: boolean;
  private startX: number;
  private startY: number;
  private destroyed: boolean;
  constructor(
    canvas: HTMLCanvasElement,
    strokeColor: { current: string },
    strokeWidth: { current: number },
    strokeStyle: { current: TStrokeStyle },
    edgeType: {current: TEdgeType},
    shapeKind: { current: Tshape },
    clicked: boolean = false,
    startX: number = 0,
    startY: number = 0,
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.existingShapes = [];
    this.history = [];
    this.shapeCount = 0;
    this.maxHistory = 50;
    this.strokeColor = strokeColor;
    this.strokeWidth = strokeWidth;
    this.strokeStyle = strokeStyle;
    this.edgeType = edgeType;
    this.shapeKind = shapeKind;
    this.clicked = clicked;
    this.startX = startX;
    this.startY = startY;
    this.destroyed = false;
    this.init();
    this.initMouseEvents();
  }

  async init() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    if (!this.ctx) return;

    this.existingShapes = await this.getShapes();
    this.shapeCount = this.existingShapes.length;
    if (this.destroyed) return;

    this.ctx.fillStyle = '#171613';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ClearCanvas();
  }

  ClearCanvas() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.existingShapes.forEach((shape) => {
      this.drawShapes(shape);
    });
  }
 getStrokeType(type:TStrokeStyle=this.strokeStyle.current) {
  if (type === 'Solid') {
      this.ctx.setLineDash([]);
    } else if (type === 'Dashed') {
      this.ctx.setLineDash([10, 5]);
    } else if (type === 'Dotted') {
      this.ctx.setLineDash([1, 8]);
    }
 }
  drawShapes(shape: Shapes) {
    this.ctx.strokeStyle = this.strokeColor.current;
    this.ctx.lineWidth = this.strokeWidth.current;
    this.ctx.quadraticCurveTo(200, 100, 200, 120);

    this.getStrokeType();
    this.ctx.beginPath();
    switch (shape.type) {
      case 'rectangle':
        this.ctx.strokeStyle = shape.attributes.color;
        this.ctx.lineWidth = shape.attributes.width
        this.getStrokeType(shape.attributes.style)
        this.ctx.strokeRect(shape.X, shape.Y, shape.width, shape.height);
        break;
      case 'ellipse':
        this.ctx.strokeStyle = shape.attributes.color;
        this.ctx.lineWidth = shape.attributes.width
        this.getStrokeType(shape.attributes.style)
        this.ctx.ellipse(shape.centerX,shape.centerY,shape.radiusX,shape.radiusY,0,0,2 * Math.PI,);
        break;
      case 'line':
        this.ctx.strokeStyle = shape.attributes.color;
        this.ctx.lineWidth = shape.attributes.width
        this.getStrokeType(shape.attributes.style)
        this.ctx.moveTo(shape.startX, shape.startY);
        this.ctx.lineTo(shape.endX, shape.endY);
        break;
      case 'triangle':
        this.ctx.strokeStyle = shape.attributes.color;
        this.ctx.lineWidth = shape.attributes.width
        this.getStrokeType(shape.attributes.style)
        this.ctx.moveTo((shape.startX + shape.endX) / 2, shape.startY);
        this.ctx.lineTo(shape.startX, shape.endY);
        this.ctx.lineTo(shape.endX, shape.endY);
        this.ctx.closePath();
        break;
      default:
        break;
    }
    this.ctx.stroke();
  }
  async getShapes() {
    try {
      const res = await getAllDrawings();
      const resposne = res.map((e) => e.elements);
      return resposne;
    } catch (error) {
      console.log(JSON.stringify(error));
      return [];
    }
  }
  initMouseEvents() {
    this.canvas.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    this.canvas.addEventListener('mousemove', this.onMouseMove);
  }
  destroy() {
    this.canvas.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.destroyed = true;
  }

  private onMouseDown = (e: MouseEvent) => {
    this.clicked = true;
    this.startX = e.offsetX;
    this.startY = e.offsetY;

  };
  private onMouseUp = (e: MouseEvent) => {
    this.clicked = false;
    const width = e.offsetX - this.startX;
    const height = e.offsetY - this.startY;

    switch (this.shapeKind.current) {
      case 'rectangle':
        this.BroadCastRectangle(width, height);
        break;
      case 'ellipse':
        this.BroadCastEllipse(width, height);
        break;
      case 'line':
        this.BroadCastLine(e.offsetX, e.offsetY);
        break;
      case 'triangle':
        this.BroadCastTriangle(e.offsetX, e.offsetY);
        break;
      default:
        break;
    }
      this.ClearCanvas();
  };
  private onMouseMove = (e: MouseEvent) => {
    if (this.clicked === false) return;
    const width = e.offsetX - this.startX;
    const height = e.offsetY - this.startY;
    this.ClearCanvas();
    this.getStrokeType();
    this.ctx.quadraticCurveTo(200, 100, 200, 120);

    this.ctx.beginPath();
    switch (this.shapeKind.current) {
      case 'rectangle':
        this.ctx.strokeRect(this.startX, this.startY, width, height);
        break;
      case 'circle':
        this.CreateCircle(width, height);
        break;
      case 'ellipse':
        this.CreateEllipse(width, height);
        break;
      case 'line':
        this.CreateLine(e.offsetX, e.offsetY);
        break;
      case 'triangle':
        this.CreateTriangle(e.offsetX, e.offsetY);
        break;
      default:
        break;
    }
    this.ctx.stroke();
  };

  CreateCircle(width: number, height: number) {
    const radius = Math.sqrt(width * width + height * height);
    this.ctx.arc(this.startX, this.startY, radius, 0, Math.PI * 2);
  }
  CreateEllipse(width: number, height: number) {
    const radiusX = Math.abs(width / 2);
    const radiusY = Math.abs(height / 2);

    const centreX = this.startX + width / 2;
    const centreY = this.startY + height / 2;

    this.ctx.ellipse(centreX, centreY, radiusX, radiusY, 0, 0, Math.PI * 2);
  }
  CreateLine(offsetX: number, offsetY: number) {
    this.ctx.moveTo(this.startX, this.startY);
    this.ctx.lineTo(offsetX, offsetY);
  }
  CreateTriangle(offsetX: number, offsetY: number) {
    this.ctx.moveTo((this.startX + offsetX) / 2, this.startY);
    this.ctx.lineTo(this.startX, offsetY);
    this.ctx.lineTo(offsetX, offsetY);
    this.ctx.closePath();
  }

  BroadCastRectangle(width: number, height: number) {
    const shape: Shapes = {
      id: crypto.randomUUID(),
      type: 'rectangle',
      X: this.startX,
      Y: this.startY,
      width,
      height,
           attributes:{
        style:this.strokeStyle.current,
        color:this.strokeStyle.current,
        width:this.strokeWidth.current,
        edge:this.edgeType.current
      }
    };
    this.existingShapes.push(shape);

    createDrawing(shape);
  }
  BroadCastEllipse(width: number, height: number) {
    const centerX = this.startX + width / 2;
    const centerY = this.startY + height / 2;

    const radiusX = Math.abs(width / 2);
    const radiusY = Math.abs(height / 2);

    const shape: Shapes = {
      id: crypto.randomUUID(),
      type: 'ellipse',
      centerX,
      centerY,
      radiusX,
      radiusY,
           attributes:{
        style:this.strokeStyle.current,
        color:this.strokeColor.current,
        width:this.strokeWidth.current,
        edge:this.edgeType.current
      }
    };
    this.existingShapes.push(shape);
    createDrawing(shape);
  }
  BroadCastLine(offsetX: number, offsetY: number) {
    const shape: Shapes = {
      id: crypto.randomUUID(),
      type: 'line',
      startX: this.startX,
      startY: this.startY,
      endX: offsetX,
      endY: offsetY,
           attributes:{
        style:this.strokeStyle.current,
        color:this.strokeColor.current,
        width:this.strokeWidth.current,
        edge:this.edgeType.current
      }

    };
    this.existingShapes.push(shape);
    createDrawing(shape);
  }
  BroadCastTriangle(offsetX: number, offsetY: number) {
    const shape: Shapes = {
      id: crypto.randomUUID(),
      type: 'triangle',
      startX: this.startX,
      startY: this.startY,
      endX: offsetX,
      endY: offsetY,
      attributes:{
        style:this.strokeStyle.current,
        color:this.strokeColor.current,
        width:this.strokeWidth.current,
        edge:this.edgeType.current
      }
    };
    this.existingShapes.push(shape);
    createDrawing(shape);
  }

  //functionalities

  undo() {
    const popped = this.existingShapes.pop();
    if (!popped) return;
    this.history.push(popped);
    this.ClearCanvas();
  }
  redo() {
    const popped = this.history.pop();
    if (!popped) return;
    this.existingShapes.push(popped);
    this.ClearCanvas();
  }

  getExistingShapeslen() {
    return this.shapeCount;
  }
}
