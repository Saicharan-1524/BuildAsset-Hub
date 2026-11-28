import CrudPage from '../components/CrudPage'
export default function Contractors({items,setItems,...actions}) {
 return <CrudPage {...actions} title="Contractors" description="Manage registered construction partners and their contact information." items={items} setItems={setItems} searchKeys={['name','contactPerson','email','phone','site']} columns={[{key:'name',label:'COMPANY'},{key:'contactPerson',label:'CONTACT PERSON'},{key:'email',label:'EMAIL'},{key:'phone',label:'PHONE'},{key:'site',label:'PRIMARY SITE'}]} fields={[{name:'name',label:'Company name'},{name:'contactPerson',label:'Contact person'},{name:'email',label:'Email',type:'email'},{name:'phone',label:'Phone number'},{name:'site',label:'Primary project site'}]}/>
}
