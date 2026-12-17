<script lang="ts">
	import { CATALOG_ORDER, registerCatalog } from '$atlas/apps/catalog';
	import { initWallpaper } from '$atlas/core/wallpaper';
	import { initThemeEngine } from '$atlas/themes/engine';
	import { registerUserApps } from '$lib/apps/criador/user-apps';
	import Desktop from '$lib/shell/Desktop.svelte';

	initThemeEngine();
	initWallpaper();
	registerCatalog(CATALOG_ORDER.map((definition) => definition.id));
	registerUserApps();
</script>

<Desktop />
