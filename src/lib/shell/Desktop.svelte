<script lang="ts">
	import { desk } from '@lotexiu/atlas/core/desk';
	import { cursorChoice } from '@lotexiu/atlas/core/panel';
	import { startMetrics } from '@lotexiu/atlas/core/metrics';
	import { installSounds } from '@lotexiu/atlas/core/sounds';
	import { followViewport } from '@lotexiu/atlas/core/viewport';
	import { installWindowKeys } from '@lotexiu/atlas/shell/window-keys';
	import { wallpaper, wallpaperEnabled } from '@lotexiu/atlas/core/wallpaper';
	import { fromReactive } from '@lotexiu/svelte';
	import Backdrop from './Backdrop.svelte';
	import ContextMenuHost from './ContextMenuHost.svelte';
	import DesktopIcons from './DesktopIcons.svelte';
	import KeysDialog from './KeysDialog.svelte';
	import Launcher from './Launcher.svelte';
	import NotificationToasts from './NotificationToasts.svelte';
	import PhysicsLayer from './PhysicsLayer.svelte';
	import ShortcutDialog from './ShortcutDialog.svelte';
	import SnapPreview from './SnapPreview.svelte';
	import SystemScreen from './SystemScreen.svelte';
	import Taskbar from './Taskbar.svelte';
	import WallpaperLayer from './WallpaperLayer.svelte';
	import WindowOverview from './WindowOverview.svelte';
	import WindowSwitcher from './WindowSwitcher.svelte';
	import WindowView from './WindowView.svelte';

	const SHEEN_SELECTOR = '.window-sheen';
	const SHEEN_REACH = 300;
	const SHEEN_STYLE = 'glass';

	const windows = fromReactive(desk.windows);
	const cursor = fromReactive(cursorChoice);
	const wallpaperOn = fromReactive(wallpaperEnabled);
	const currentWallpaper = fromReactive(wallpaper);

	const showWallpaper = $derived(wallpaperOn.current && currentWallpaper.current !== undefined);
	const orderedWindows = $derived([...windows.current].sort((left, right) => left.id.localeCompare(right.id)));

	$effect(() => {
		document.documentElement.dataset['cursor'] = cursor.current ?? 'default';
	});

	$effect(() => installSounds());

	$effect(() => installWindowKeys());

	$effect(() => {
		const stops = [startMetrics(), followViewport()];
		return () => stops.forEach((stop) => stop());
	});

	$effect(() => {
		let frame = 0;
		const follow = (event: PointerEvent) => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				if (document.documentElement.dataset['style'] !== SHEEN_STYLE) return;
				for (const sheen of document.querySelectorAll<HTMLElement>(SHEEN_SELECTOR)) {
					const bounds = (sheen.parentElement ?? sheen).getBoundingClientRect();
					const offsetX = event.clientX - bounds.left;
					const offsetY = event.clientY - bounds.top;
					const reachable = offsetX > -SHEEN_REACH && offsetY > -SHEEN_REACH && offsetX < bounds.width + SHEEN_REACH && offsetY < bounds.height + SHEEN_REACH;
					if (!reachable) continue;
					sheen.style.setProperty('--sheen-x', `${offsetX}px`);
					sheen.style.setProperty('--sheen-y', `${offsetY}px`);
				}
			});
		};
		window.addEventListener('pointermove', follow, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('pointermove', follow);
		};
	});
</script>

<div class="desk">
	<div class="desk-background">
		{#if showWallpaper}
			<WallpaperLayer />
		{:else}
			<Backdrop />
		{/if}
	</div>
	<DesktopIcons />
	{#each orderedWindows as managed (managed.id)}
		<WindowView {managed} />
	{/each}
	<SnapPreview />
	<PhysicsLayer />
	<Taskbar />
	<ShortcutDialog />
	<WindowOverview />
	<WindowSwitcher />
	<ContextMenuHost />
	<NotificationToasts />
	<Launcher />
	<KeysDialog />
	<SystemScreen />
</div>
