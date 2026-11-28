import { X } from 'lucide-react'
export default function Modal({title,children,onClose}) {
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal"><header><h3>{title}</h3><button className="icon-button" onClick={onClose}><X size={19}/></button></header>{children}</section></div>
}
