import type { Attachment } from 'svelte/attachments';
import { mountFolderTarget } from '@lotexiu/atlas/shell/desktop-drop';

export const dropFolder = (folder: string | undefined): Attachment<HTMLElement> => (element) => mountFolderTarget(element, folder);
