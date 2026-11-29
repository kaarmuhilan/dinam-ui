/** @jsxRuntime automatic */
import { useState } from 'react';
import { MoneyInput, PhoneInput, TimeInput, DurationInput, SkeletonRows, QtyStepper } from '../index';
export default { title: 'DS11 Fields' };
export function Quantities() {
  const [min, setMin] = useState(1), [middle, setMiddle] = useState(10), [max, setMax] = useState(5000);
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}><QtyStepper value={min} onChange={setMin} label="At minimum" /><QtyStepper value={middle} onChange={setMiddle} label="Wedding album quantity" /><QtyStepper value={max} onChange={setMax} label="At maximum" /></div>;
}

export function Money() {
  const [price, setPrice] = useState<number | null>(85000), [payment, setPayment] = useState<number | null>(95000);
  const [discount, setDiscount] = useState<number | null>(5000), [masked, setMasked] = useState(true);
  return <div className="grid gap-5 sm:grid-cols-2">
    <MoneyInput label="Package price" value={price} onChange={setPrice} words presets={[25000,85000,150000]} />
    <MoneyInput label="Discount" allowPercent={{ of: price ?? 0 }} value={discount} onChange={setDiscount} />
    <MoneyInput label="Amount received" size="lg" max={75000} maxMessage="More than the ₹75,000 due" value={payment} onChange={setPayment} />
    <MoneyInput label="Total" readOnly value={(price ?? 0) - (discount ?? 0)} onChange={() => {}} />
    <MoneyInput label="Salary" value={price} onChange={setPrice} masked={masked} readOnly onReveal={() => setMasked(false)} />
  </div>;
}
export function Phones() {
  const [phone, setPhone] = useState(''), [same, setSame] = useState(true), [wa, setWa] = useState(''), [opened,setOpened] = useState(false);
  return <><PhoneInput label="Mobile number" value={phone} onChange={setPhone} whatsapp={{ same, onSameChange:setSame, value:wa, onChange:setWa }}
    duplicate={phone === '+919876543210' ? {name:'Priya Raman',detail:'2 bookings',onOpen:()=>setOpened(true)} : undefined} />
    {opened && <p>Priya Raman · 2 bookings</p>}</>;
}
export function TimesAndDuration() {
  const [time, setTime] = useState<number | null>(390), [duration,setDuration] = useState(480);
  return <div className="grid gap-5"><TimeInput label="Ready by" value={time} onChange={setTime} />
    <TimeInput label="Package start" value={390} onChange={() => {}} disabled hint="Set by the package" />
    <DurationInput label="Shoot length" start={time ?? 390} value={duration} onChange={setDuration} busy={[{start:1020,end:1140,label:'Reception'}]} /></div>;
}
export function LoadingRows() { return <SkeletonRows rows={5} />; }
