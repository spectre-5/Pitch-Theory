/* The parts of Three.js the 3D stage uses, bundled into js/vendor/three.js. To rebuild after changing this list:
   npm install --no-save three@0.188.0 esbuild && npx esbuild tools/three-entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=js/vendor/three.js */
export {
  WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, Color, Vector3, Matrix4, Quaternion,
  Group, Mesh, InstancedMesh, LineSegments, BufferGeometry, BufferAttribute, PlaneGeometry, SphereGeometry, CylinderGeometry, LatheGeometry, OctahedronGeometry, Vector2,
  MeshLambertMaterial, MeshBasicMaterial, LineBasicMaterial, CanvasTexture, DataTexture, SRGBColorSpace, LinearFilter, DoubleSide, PCFShadowMap, DynamicDrawUsage
} from 'three';
