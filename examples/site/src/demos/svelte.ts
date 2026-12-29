import { mount as mountSvelte, unmount } from "svelte";
import SvelteDemo from "./SvelteDemo.svelte";

export function mount(container: HTMLElement): () => void {
  const instance = mountSvelte(SvelteDemo, { target: container });
  return () => { void unmount(instance); container.innerHTML = ""; };
}
