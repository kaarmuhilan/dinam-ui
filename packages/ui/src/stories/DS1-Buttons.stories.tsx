/** @jsxRuntime automatic */
import { Plus } from 'lucide-react';
import { Button, IconButton } from '../index';

export default { title: 'DS1 Buttons' };
export const Variants = () => <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
  <Button>Primary</Button><Button variant="secondary">Secondary</Button>
  <Button variant="quiet">Quiet</Button><Button variant="danger">Danger</Button>
  <Button disabled>Disabled</Button><IconButton label="Add item"><Plus /></IconButton>
</div>;
