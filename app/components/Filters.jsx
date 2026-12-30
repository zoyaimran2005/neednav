import Form from "next/form";
import Link from "next/link";
import { capitalize } from "@/lib/options.mjs";

// A search box and dropdowns. The choices go into the address, like /cases?q=food&city=Multan
export default function Filters({ path, values, placeholder, dropdowns }) {
  return (
    <Form action={path} className="card filters" key={JSON.stringify(values)}>
      <div className="field">
        <label htmlFor="q">Search</label>
        <input id="q" name="q" type="search" defaultValue={values.q} placeholder={placeholder} />
      </div>
      {dropdowns.map(({ name, label, options }) => (
        <div className="field" key={name}>
          <label htmlFor={name}>{label}</label>
          <select id={name} name={name} defaultValue={values[name] ?? ""}>
            <option value="">All</option>
            {options.map((option) => <option key={option} value={option}>{capitalize(option)}</option>)}
          </select>
        </div>
      ))}
      <div className="actions">
        <button className="button button-green">Search</button>
        <Link href={path} className="button button-outline">Clear</Link>
      </div>
    </Form>
  );
}
