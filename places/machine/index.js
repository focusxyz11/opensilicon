/* stub */
export function createMachine(stage) {
  const group = new stage.THREE.Group(); stage.scene.add(group);
  return { group, update({ zoom }) { group.visible = zoom >= -0.22 && zoom < -0.02; return group.visible ? { by: 1, span: 9e8, center: [0, 0, 0], tilt: 0.7, turn: 0.3, alone: true } : null; }, holds: zoom => zoom >= -0.22 && zoom < -0.05, pick: () => null, labels: () => [], bars: () => [] };
}
