import { TILE_WIDTH, TILE_HEIGHT, GAME_WIDTH, MAP_COLS, MAP_ROWS } from './Constants';

// Convert grid coordinates to screen (isometric) coordinates
export function gridToScreen(gridX: number, gridY: number): { x: number; y: number } {
  const offsetX = GAME_WIDTH / 2;
  const offsetY = 150; // Top margin for UI

  const screenX = (gridX - gridY) * (TILE_WIDTH / 2) + offsetX;
  const screenY = (gridX + gridY) * (TILE_HEIGHT / 2) + offsetY;

  return { x: screenX, y: screenY };
}

// Convert screen coordinates to grid coordinates
export function screenToGrid(screenX: number, screenY: number): { x: number; y: number } {
  const offsetX = GAME_WIDTH / 2;
  const offsetY = 150;

  const adjustedX = screenX - offsetX;
  const adjustedY = screenY - offsetY;

  const gridX = (adjustedX / (TILE_WIDTH / 2) + adjustedY / (TILE_HEIGHT / 2)) / 2;
  const gridY = (adjustedY / (TILE_HEIGHT / 2) - adjustedX / (TILE_WIDTH / 2)) / 2;

  return { x: Math.floor(gridX), y: Math.floor(gridY) };
}

// Check if grid position is valid
export function isValidGridPosition(gridX: number, gridY: number): boolean {
  return gridX >= 0 && gridX < MAP_COLS && gridY >= 0 && gridY < MAP_ROWS;
}

// Get distance between two grid points
export function getGridDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

// Get distance between two screen points
export function getScreenDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

// Interpolate between two points
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

// Get angle between two points in radians
export function getAngle(x1: number, y1: number, x2: number, y2: number): number {
  return Math.atan2(y2 - y1, x2 - x1);
}

// Get center of map in screen coordinates
export function getMapCenter(): { x: number; y: number } {
  return gridToScreen(MAP_COLS / 2, MAP_ROWS / 2);
}
