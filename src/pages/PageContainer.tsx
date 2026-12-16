import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";

export function PageContainer() {
    const { pathname } = useLocation();
    const path = pathname.replace(/\/+$/, "");
    const isDetail = path !== "/work" && path !== "/blog";
    // Keep the wrapper still on return so it does not shift restored scroll positions.
    const [visitedDetail, setVisitedDetail] = useState(isDetail);

    useEffect(() => {
        if (isDetail) setVisitedDetail(true);
    }, [isDetail]);

    return (
        <div className={`App-body${isDetail || visitedDetail ? " page-container--static" : ""}`}>
            <Outlet />
        </div>
    );
}
