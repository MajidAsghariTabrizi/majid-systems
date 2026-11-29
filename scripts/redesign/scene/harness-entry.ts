import { mountScene } from '../../../src/components/living/scene/renderer';
import { buildScene, LAYER_ORDER, ASPECT, PLANE_W, PLANE_H } from '../../../src/components/living/scene/geometry';
(window as any).__scene = { mountScene, buildScene, LAYER_ORDER, ASPECT, PLANE_W, PLANE_H };
