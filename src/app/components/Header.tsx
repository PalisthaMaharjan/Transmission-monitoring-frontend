import Image from "next/image";
import Link from "next/link";

const Header = () => {
  return (
    <nav className=" bg-linear-to-br from-blue-50 to-indigo-100 sticky top-0 z-50">
       <div className="max-w-[90%] mx-auto px-2 py-4 flex items-center justify-between gap-3">
        
        <div className="flex items-center space-x-2">
          <Link href="/">
          <Image
           src="/logo.png" 
           alt="TransmissionPro" 
           height={0}
           width={0}
           className="rounded-lg w-auto h-auto sm:h-20" 
           unoptimized
          />
          </Link>
        </div>
        <Link
          href="/"
          className="bg-[#006699] text-white px-4 py-2 rounded-lg hover:bg-[#36a4db] transition"
        >
          Dashboard
        </Link>
       </div>
      </nav>
  );
};

export default Header;