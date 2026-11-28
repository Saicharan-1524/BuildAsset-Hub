import CrudPage from '../components/CrudPage'
import { DEMO_MODE } from '../services/api'
export default function Equipment({items,setItems,...actions}) {
 const columns=[{key:'name',label:'EQUIPMENT'},{key:'category',label:'CATEGORY'},...(DEMO_MODE?[{key:'serialNumber',label:'SERIAL NUMBER'}]:[]),{key:'location',label:'LOCATION'},{key:'dailyRate',label:'DAILY RATE',money:true},{key:'status',label:'STATUS',status:true}]
 const fields=[{name:'name',label:'Equipment name'},{name:'category',label:'Category',options:['Excavator','Backhoe Loader','Crane','Tipper','Bulldozer','Other']},...(DEMO_MODE?[{name:'serialNumber',label:'Serial number'}]:[]),{name:'location',label:'Current location'},{name:'dailyRate',label:'Daily rental rate (₹)',type:'number'},{name:'status',label:'Availability status',options:['AVAILABLE','RENTED','DISPATCHED','MAINTENANCE']}]
 return <CrudPage {...actions} title="Equipment" description="Catalog, monitor and maintain your construction fleet." items={items} setItems={setItems} searchKeys={['name','category','serialNumber','location','status']} columns={columns} fields={fields}/>
}
