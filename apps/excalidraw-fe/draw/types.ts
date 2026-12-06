export type Tshape =
  | 'circle'
  | 'rectangle'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'line'
  | 'arrow'
  | 'pencil'
  | null;

export type TStrokeStyle = 'Solid' | 'Dotted' | 'Dashed';
export type TEdgeType = 'round' | 'square';

export type ShapesAttributes = {
  width: number;
  style: TStrokeStyle;
  color: string;
  edge: string;
};
export type Shapes =
  | {
      id: string;
      type: 'rectangle';
      X: number;
      Y: number;
      width: number;
      height: number;
      attributes: ShapesAttributes;
    }
  | {
      id: string;
      type: 'ellipse';
      centerX: number;
      centerY: number;
      radiusX: number;
      radiusY: number;
      attributes: ShapesAttributes;
    }
  | {
      id: string;
      type: 'line';
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      attributes: ShapesAttributes;
    }
  | {
      id: string;
      type: 'arrow';
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      attributes: ShapesAttributes;
    }
  | {
      id: string;
      type: 'triangle';
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      attributes: ShapesAttributes;
    }
  | {
      id: string;
      type: 'diamond';
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      attributes: ShapesAttributes;
    }
  | {
      id: string;
      type: 'pencil';
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      attributes: ShapesAttributes;
    };

export interface ApiRes {
  id: string;
  roomId: number;
  userId: string;
  data: string;
  createdAt: Date;
}
