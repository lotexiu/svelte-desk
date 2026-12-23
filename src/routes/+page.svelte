<script lang="ts">
	import { CATALOG_ORDER, registerCatalog } from '@lotexiu/atlas/apps/catalog';
	import { initWallpaper } from '@lotexiu/atlas/core/wallpaper';
	import { initThemeEngine } from '@lotexiu/atlas/themes/engine';
	import { registerUserApps } from '@lotexiu/atlas/apps/criador/user-apps';
	import Desktop from '$lib/shell/Desktop.svelte';

	initThemeEngine();
	initWallpaper();
	registerCatalog(CATALOG_ORDER.map((definition) => definition.id));
	registerUserApps();
</script>

<Desktop />
