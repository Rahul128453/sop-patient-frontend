"use client";
import React, { useState } from "react";

import HealthTable from "@/components/featured/health-profile/HealthTable";
import Button from "@/components/shared/Button";
import { Plus } from "@/icons/plus";
import HealthAddModal from "@/components/shared/Modal/healthAdd";

const HealthProfile = () => {
  const [menuOpen, setMenuOpen] = useState<number | null>(null);
  const [menuOpenTwo, setMenuOpenTwo] = useState<number | null>(null);

  const toggleMenu = (index: number | null) => {
    setMenuOpen(menuOpen === index ? null : index);
  };

  const toggleMenuTwo = (index: number | null) => {
    setMenuOpenTwo(menuOpenTwo === index ? null : index);
  };

  const medications = [
    {
      name: "10mg/5ml oral solution sugar free",
      source: "You added on DD/MM/YY",
      enableStatus: false,
    },
    {
      name: "10mg/5ml oral solution sugar",
      source: "Doctor added on DD/MM/YY",
      enableStatus: true,
    },
  ];
  const medicalConditions = [
    { name: "Diabetes Type 1", source: "You added on DD/MM/YY" },
    { name: "Diabetes Type 2", source: "You added on DD/MM/YY" },
  ];

  const healthTables = [
    {
      title: "Medications",
      data: medications,
      onAdd: () => alert("Add new Medication"),
      menuOpen,
      toggleMenu,
    },
    {
      title: "Medical conditions",
      data: medicalConditions,
      onAdd: () => alert("Add new Condition"),
      menuOpen: menuOpenTwo,
      toggleMenu: toggleMenuTwo,
    },
  ];

  const [isModalOpen, setModalOpen] = useState(false);
  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  return (
    <main className="w-full overflow-auto no-scrollbar h-full">
      <div className="flex items-center text-forge-grey-900 font-medium text-font-size-3xl md:text-font-size-4xl gap-3 leading-normal tracking-tight">
        Health profile
      </div>
      <div className="mt-3">
        <p className="text-font-size-sm md:text-font-size-base text-forge-grey-600 leading-normal">
          We've captured everything you've told us so far about any medications,
          medical conditions, and allergies. You can review and update this
          information at any time.
        </p>
      </div>
      {/* Health profile */}
      {healthTables.map((table) => (
        <HealthTable
          key={table.title}
          title={table.title}
          data={table.data}
          onAdd={table.onAdd}
          menuOpen={table.menuOpen}
          toggleMenu={table.toggleMenu}
        />
      ))}

      <div className="my-10">
        <h3 className="text-font-size-xl md:text-font-size-xxl text-forge-grey-900 font-medium mb-4 tracking-tight leading-normal">
          Allergies
        </h3>
        <div className="bg-forge-grey-50 min-h-[164px] md:min-h-[214px] rounded-md flex items-center justify-center flex-col border border-dashed border-forge-grey-300 p-4">
          <h5 className="text-font-size-sm text-forge-grey-500 text-center font-normal leading-normal">
            Add any medications you currently taking. E.g. penicillin, metformin
          </h5>

          <Button
            className=" w-full md:w-auto cursor-pointer !text-forge-grey-600 py-2 px-4 !rounded-full border border-forge-grey-300 !h-auto p-1 mt-4 bg-pure-white"
            onClick={openModal}
          >
            <div className="flex items-center justify-center gap-1">
              <Plus />
              <span className="text-font-size-base font-medium leading-normal">
                Add
              </span>
            </div>
          </Button>
        </div>
      </div>
      <HealthAddModal isOpen={isModalOpen} onClose={closeModal} />
    </main>
  );
};

export default HealthProfile;
