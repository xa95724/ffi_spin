import "./Header.css";
export default function Header() {
  return <header className="site-header">
    <a className="brand" href="/" aria-label="Home"><img src="/ffi_logo.png" alt="Free Fire India" /></a>
    <a className="header-menu" href="#rewards" aria-label="View rewards"><span/><span/><span/></a>
  </header>;
}
