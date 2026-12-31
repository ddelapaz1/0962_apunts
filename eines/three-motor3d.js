// Entrada per generar estatics/js/motor3d/three.js amb només el que fa servir el motor 3D:
//   npx esbuild@0.25.0 eines/three-motor3d.js --bundle --minify --format=esm --outfile=estatics/js/motor3d/three.js   (cal «npm i --no-save three@0.180.0»)
export { WebGLRenderer, PMREMGenerator, Scene, PerspectiveCamera, Raycaster, Group, Mesh, Shape, Path, ShapeUtils, Vector2, Vector3, Matrix4, Color, BufferGeometry, Float32BufferAttribute,
  PlaneGeometry, BoxGeometry, SphereGeometry, CylinderGeometry, TorusGeometry, ExtrudeGeometry, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial, CanvasTexture,
  DirectionalLight, HemisphereLight, RepeatWrapping, SRGBColorSpace, NoColorSpace, NeutralToneMapping, PCFSoftShadowMap, BackSide } from 'three';
export { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
