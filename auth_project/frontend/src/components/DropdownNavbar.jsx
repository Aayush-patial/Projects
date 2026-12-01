import React from "react";

const DropdownNavbar = () => {
  return (
    <nav className="dropdown-navbar">
      <ul className="menu">
        <li className="menu-item">
          Furniture
          <ul className="dropdown">
            <li>Sofas</li>
            <li>Chairs</li>
            <li>Tables</li>
            <li>Storage</li>
          </ul>
        </li>
        <li className="menu-item">
          Kitchen
          <ul className="dropdown">
            <li>Cookware</li>
            <li>Appliances</li>
            <li>Utensils</li>
          </ul>
        </li>
        <li className="menu-item">
          Decor & Pillows
          <ul className="dropdown">
            <li>Wall Art</li>
            <li>Cushions</li>
            <li>Throws</li>
          </ul>
        </li>
        <li className="menu-item sale">SALE</li>
        <li className="menu-item">Crate&kids</li>
      </ul>
    </nav>
  );
};

export default DropdownNavbar;
