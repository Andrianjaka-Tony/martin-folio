import { DelimitedText } from "@/components/shared/delimited-text";

export function SidebarFooter() {
  return (
    <div
      className="modal-footer bg-white fixed z-20 bottom-0 right-0 py-2.5 px-4 w-xl grid grid-cols-3 gap-2"
      style={{ opacity: 0 }}
    >
      <div className="h-20 bg-black col-span-2 flex items-center justify-center">
        <DelimitedText className="border-white">
          <span className="text-white leading-none">All projects</span>
        </DelimitedText>
      </div>
      <div className="bg-white h-20 border flex items-center justify-center">
        <DelimitedText>Contact</DelimitedText>
      </div>
    </div>
  );
}
