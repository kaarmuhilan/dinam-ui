/** @jsxRuntime automatic */
import { useState } from 'react';
import { QtyStepper } from '../index';
export default { title: 'DS11 Fields' };
export function Quantities() {
  const [min, setMin] = useState(1), [middle, setMiddle] = useState(10), [max, setMax] = useState(5000);
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}><QtyStepper value={min} onChange={setMin} label="At minimum" /><QtyStepper value={middle} onChange={setMiddle} label="Wedding album quantity" /><QtyStepper value={max} onChange={setMax} label="At maximum" /></div>;
}
