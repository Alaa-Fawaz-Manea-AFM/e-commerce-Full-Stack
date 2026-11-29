"use client";
import { adminTabPanelUser } from "@/constant/Constant";
import { ISearchParams } from "@/types";
import BtnPaginations from "./BtnPaginations";
import { useUserContextAdmin } from "@/context/AdminMyState";
import { useEffect } from "react";
import { formatDate } from "@/constant/api";
import { DataActions } from "@/actions/dataActions";

const AdminUsers = ({ page = 1 }: ISearchParams) => {
  const { users, setUsers } = useUserContextAdmin();

  useEffect(() => {
    const fetchUser = async () => {
      if (users?.meta?.page === page) return;
      const result = await DataActions(
        "get",
        `admin-dashboard/users?page=${page}`,
        undefined,
        null,
      );
      if (!result.success) return;

      setUsers(result?.data);
    };

    fetchUser();
  }, [page]);

  return (
    <div className="w-[95%] md:w-[90%] mx-auto mt-6">
      <div className="w-full overflow-x-auto rounded-2xl border border-custom-green shadow-xl">
        <table className="w-full text-sm text-left text-zinc-500 dark:text-zinc-400 border-collapse">
          <thead className="text-xs uppercase border-b border-custom-green">
            <tr>
              {adminTabPanelUser?.map((tab) => (
                <th
                  key={tab}
                  scope="col"
                  className="px-6 py-4 font-bold tracking-wider"
                >
                  {tab}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
            {users?.users?.map((user, i) => {
              const { id, name, email, createdAt } = user;

              return (
                <tr key={id} className="transition-colors duration-150">
                  <td className="px-6 py-4 font-semibold text-zinc-400 dark:text-zinc-600 w-16">
                    {++i}.
                  </td>
                  <td className="px-6 py-4 font-medium text-zinc-900 dark:text-white max-w-52 truncate">
                    {name}
                  </td>

                  <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 max-w-62 truncate">
                    {email}
                  </td>

                  <td className="px-6 py-4 text-zinc-400 dark:text-zinc-500 whitespace-nowrap">
                    {createdAt ? formatDate(createdAt) : "---"}
                  </td>
                </tr>
              );
            })}

            {(!users?.users || users.users.length === 0) && (
              <tr>
                <td
                  colSpan={adminTabPanelUser?.length || 4}
                  className="text-center py-12 text-zinc-500 font-medium"
                >
                  No users found in this page.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-2">
        <BtnPaginations totalPage={users?.meta?.totalPages || 0} page={page} />
      </div>
    </div>
  );
};

export default AdminUsers;
