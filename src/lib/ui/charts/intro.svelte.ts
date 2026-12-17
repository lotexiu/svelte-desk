import { EasingUtils, Tween } from '@lotexiu/typescript'
import { fromReactive } from '@lotexiu/svelte'
import type { TReactiveValue } from '@lotexiu/svelte'

const INTRO_DURATION = 900

export function createIntro(restartKey: () => unknown, enabled: () => boolean): TReactiveValue<number> {
	const tween = new Tween(enabled() ? 0 : 1, { duration: INTRO_DURATION, easing: EasingUtils.easeOut })
	$effect(() => {
		restartKey()
		if (!enabled()) {
			tween.jump(1)
			return
		}
		tween.jump(0)
		tween.to(1)
		return tween.stop
	})
	return fromReactive(tween.value)
}
