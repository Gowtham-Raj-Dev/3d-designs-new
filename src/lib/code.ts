/** Ready code for one model: the model pages and /for-developers/ show it. clip: null for a still model. */
export const snippets = (url: string, name: string, clip: string | null) => {
  const file = url.split("/").at(-1)!;
  return [
    { name: "three.js", code: `import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Download ${file} and put it in your public folder.
const gltf = await new GLTFLoader().loadAsync("/models/${file}");
scene.add(gltf.scene);
${clip ? `
const mixer = new THREE.AnimationMixer(gltf.scene);
const clip = THREE.AnimationClip.findByName(gltf.animations, "${clip}");
mixer.clipAction(clip).play();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  mixer.update(clock.getDelta());
  renderer.render(scene, camera);
});` : `
renderer.setAnimationLoop(() => renderer.render(scene, camera));`}` },
    { name: "React", code: clip ? `import { useEffect } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";

export function Model(props) {
  const { scene, animations } = useGLTF("/models/${file}");
  const { ref, actions } = useAnimations(animations);
  useEffect(() => { actions["${clip}"]?.reset().play(); }, [actions]);
  return <primitive ref={ref} object={scene} {...props} />;
}` : `import { Clone, useGLTF } from "@react-three/drei";

export function Model(props) {
  const { scene } = useGLTF("/models/${file}");
  return <Clone object={scene} castShadow receiveShadow {...props} />;
}` },
    { name: "HTML", code: `<script type="module" src="https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js"></script>

<model-viewer src="/models/${file}" alt="${name}"
  camera-controls auto-rotate shadow-intensity="1"${clip ? `
  autoplay animation-name="${clip}"` : ""}
  style="width: 100%; height: 480px"></model-viewer>` },
    { name: "Babylon.js", code: `import { AppendSceneAsync } from "@babylonjs/core/Loading/sceneLoader";
import "@babylonjs/loaders/glTF";

await AppendSceneAsync("/models/${file}", scene);${clip ? `
scene.stopAllAnimations();
scene.getAnimationGroupByName("${clip}")?.start(true);` : ""}` },
    { name: "Godot", code: clip ? `# Drag ${file} into the project, then add it to your scene.
@onready var anim: AnimationPlayer = $Model/AnimationPlayer

func _ready() -> void:
    anim.get_animation("${clip}").loop_mode = Animation.LOOP_LINEAR
    anim.play("${clip}")` : `# Drag ${file} into the project, then:
var model := preload("res://models/${file}").instantiate()
add_child(model)
model.position = Vector3(0, 0, 0) # it stands on the floor` },
  ];
};
