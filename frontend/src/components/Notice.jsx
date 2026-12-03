export default function Notice({ children }) {
  return children ? <p role="alert" className="my-4 rounded-xl bg-red-100 px-4 py-3 text-red-900">{children}</p> : null;
}
