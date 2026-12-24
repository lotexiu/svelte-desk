<script lang="ts">
	import { Popover, Slider } from '@lotexiu/typescript';
	import type { TPanelPosition } from '@lotexiu/atlas/core/panel';
	import { openAppById } from '@lotexiu/atlas/shell/actions';
	import { QUICK_TILES } from '@lotexiu/atlas/shell/quick-tiles';
	import { lockScreen } from '@lotexiu/atlas/system/phase';
	import { nightWarmth, SCREEN_LIMITS, screenBrightness } from '@lotexiu/atlas/system/screen';
	import { takeScreenshot } from '@lotexiu/atlas/system/screenshot';
	import Avatar from '$lib/ui/Avatar.svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import Popup from '$lib/ui/Popover.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import QuickTile from './QuickTile.svelte';

	const PLACEMENTS = { bottom: 'top-end', top: 'bottom-end', left: 'right-end', right: 'left-end' } as const;

	const percent = (value: number) => `${Math.round(value * 100)}%`;

	let { position }: { position: TPanelPosition } = $props();

	const control = $derived(new Popover({ placement: PLACEMENTS[position], offset: 10 }));
	const brightness = new Slider({ min: SCREEN_LIMITS.BRIGHTNESS, max: 1, step: 0.05, value: screenBrightness, format: percent });
	const warmth = new Slider({ min: SCREEN_LIMITS.WARMTH, max: 1, step: 0.05, value: nightWarmth, format: percent });

	function closeAnd(run: () => unknown) {
		control.hide();
		run();
	}
</script>

<Popup {control} triggerName="Ajustes rápidos" triggerClass="btn quick-button">
	{#snippet triggerLabel()}
		<Avatar />
	{/snippet}
	<div class="quick-settings">
		<div class="quick-tiles">
			{#each QUICK_TILES as tile (tile.id)}
				<QuickTile {tile} />
			{/each}
			<button type="button" class="quick-tile" onclick={() => closeAnd(takeScreenshot)}><Icon name="Camera" size={18} /> Capturar a tela</button>
		</div>
		<div class="quick-slider" title="Brilho"><Icon name="Sun" size={18} /><SliderView control={brightness} label="Brilho da tela" /></div>
		<div class="quick-slider" title="Calor da luz noturna"><Icon name="Sunrise" size={18} /><SliderView control={warmth} label="Calor da luz noturna" /></div>
		<div class="row">
			<button type="button" class="btn grow" data-size="small" onclick={() => closeAnd(() => openAppById('configuracoes'))}><Icon name="Settings" size={14} /> Configurações</button>
			<button type="button" class="btn grow" data-size="small" onclick={() => closeAnd(lockScreen)}><Icon name="Lock" size={14} /> Bloquear</button>
		</div>
	</div>
</Popup>
