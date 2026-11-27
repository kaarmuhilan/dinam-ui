/** @jsxRuntime automatic */
import { Link, MoreHorizontal, Trash2 } from 'lucide-react';
import { Button, IconButton, Menu, MenuItem, MenuSeparator, Tooltip } from '../index';
export default { title: 'DS10 Menu and tooltip' };
export const Actions = () => <div style={{ display: 'flex', gap: 24 }}><Menu trigger={<IconButton label="More"><MoreHorizontal /></IconButton>} align="end"><MenuItem icon={Link} shortcut="↵" onSelect={() => {}}>View on website</MenuItem><MenuSeparator /><MenuItem icon={Trash2} tone="danger" onSelect={() => {}}>Delete</MenuItem></Menu><Tooltip content="Add a package with a price first"><IconButton label="Publish"><Link /></IconButton></Tooltip><Tooltip content="This action needs a priced package"><Button aria-disabled="true">Unavailable action</Button></Tooltip></div>;
export const TopEdgeFlip = () => <div style={{ position: 'fixed', top: 2, left: 8 }}><Tooltip content="Flips below near the top edge"><IconButton label="Top-edge hint"><MoreHorizontal /></IconButton></Tooltip></div>;
