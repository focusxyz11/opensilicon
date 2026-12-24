/* stub */
export function createMind(stage) {
  const group = new stage.THREE.Group(); stage.scene.add(group);
  return { group, update({ zoom }) { group.visible = zoom < -0.22; return group.visible ? { by: 1, span: 100, center: [0, 0, 0], tilt: 0.7, turn: 0.3, alone: true, bent: true } : null; }, holds: zoom => zoom < -0.22, pick: () => null, labels: () => [], bars: () => [] };
}
