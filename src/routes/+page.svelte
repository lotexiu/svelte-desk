<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { CATALOG_ORDER, registerCatalog } from '@lotexiu/atlas/apps/catalog';
	import { initWallpaper } from '@lotexiu/atlas/core/wallpaper';
	import { initThemeEngine } from '@lotexiu/atlas/themes/engine';
	import { registerUserApps } from '@lotexiu/atlas/apps/criador/user-apps';
	import { startSession } from '@lotexiu/atlas/shell/session';
	import { recoverLoginFocus } from '@lotexiu/atlas/system/login';
	import { startSystem } from '@lotexiu/atlas/system/start';
	import Desktop from '$lib/shell/Desktop.svelte';

	initThemeEngine();
	initWallpaper();
	registerCatalog(CATALOG_ORDER.map((definition) => definition.id));
	registerUserApps();
	startSession('svelte');
	startSystem();
	afterNavigate(recoverLoginFocus);
</script>

<Desktop />
