import React from "react";
import dynamic from "next/dynamic";

import { withMemoKeys } from "@/utils/withMemo";
import Profile from "@/components/featured/account-tab/Profile";
import DeliveryPayment from "@/components/featured/account-tab/DeliveryPayment";
import LoginSecurity from "@/components/featured/account-tab/LoginSecurity";
// import Preferences from "@/components/featured/account-tab/Preferences";
import HomeSkeleton from "@/components/shared/Loader/HomeSkeleton";

// Lazy load heavy components (only load when needed)
const CustomTab = dynamic(() => import("@/components/shared/CustomTab"), {
  ssr: false,
});

interface AccountProps {
  userId: string;
}

const Account: React.FC<AccountProps> = ({ userId }) => {
  if (!userId) {
    return <HomeSkeleton />;
  }
  return (
    <main className="w-full overflow-auto no-scrollbar h-full">
      <div className="flex items-center text-forge-dark-grey-900 font-normal text-[28px] md:text-font-size-4xl gap-3 leading-none px-0">
        My details
      </div>

      <div className="w-full">
        <CustomTab
          tabs={[
            {
              tab_name: "Profile",
              tabComp: <Profile userId={userId} />,
            },
            {
              tab_name: "Delivery",
              tabComp: <DeliveryPayment userId={userId} />,
            },
            {
              tab_name: "Login and security",
              tabComp: <LoginSecurity />,
            },
            // {
            //   tab_name: "Preferences",
            //   tabComp: <Preferences />,
            // },
          ]}
          // onChange={() => {}}
          scrollBarDisplay={false}
          tabsFullHeight={true}
          tabType="simpleTab"
          tabWrapperClass="px-0 md:my-12 my-6 border-b border-forge-dark-grey-200"
        />
      </div>
    </main>
  );
};

// Optimize with React.memo - only re-render when userId changes
export default withMemoKeys(Account, ["userId"]);
