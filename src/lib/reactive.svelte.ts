import { createSubscriber } from 'svelte/reactivity'
import type { Attachment } from 'svelte/attachments'
import { AttributeUtils, PointerUtils } from '@lotexiu/dom'
import { computed } from '@lotexiu/typescript'
import type { LayerStack, TAttributes, TReactive } from '@lotexiu/typescript'

type TPartsOwner = { readonly parts: object }

type TLayerOwner = { readonly id: string; readonly layers: LayerStack }

export function reactive<Value>(source: TReactive<Value>): { readonly current: Value } {
	const subscribe = createSubscriber((update) => source.subscribe(update))
	return {
		get current() {
			subscribe()
			return source()
		},
	}
}

export function track<Value>(read: () => Value): { readonly current: Value } {
	return reactive(computed(read))
}

export function part(owner: TPartsOwner, name: string, key?: unknown): Attachment<HTMLElement | SVGElement> {
	return (element) => {
		const factory = (owner.parts as Record<string, (key?: unknown) => TAttributes>)[name]
		return AttributeUtils.bind(element, () => factory(key))
	}
}

export function bindLayer(owner: () => TLayerOwner, open: () => boolean): void {
	$effect(() => {
		const current = owner()
		if (!open()) return
		current.layers.push(current.id)
		return () => current.layers.remove(current.id)
	})
}

export function outsidePointer(inside: () => readonly (Element | null | undefined)[], handler: () => void, active: () => boolean): void {
	$effect(() => {
		if (!active()) return
		return PointerUtils.onOutside(inside, handler)
	})
}

export function portal(): Attachment<HTMLElement> {
	return (element) => {
		document.body.appendChild(element)
		return () => element.remove()
	}
}
