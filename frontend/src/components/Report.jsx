import React from 'react'

const Report = ({summary , report}) => {
    return (
        <>
            <div>

                <h1 className="mt-2 text-3xl font-bold text-[#17324D]">
                    Business Performance Summary
                </h1>

                <p className="mt-3 max-w-4xl text-sm leading-7 text-[#64748B]">
                    {summary}
                </p>
            </div>
            <div>

                <h1 className="mt-2 text-3xl font-bold text-[#17324D]">
                    Business Performance Report
                </h1>

                <p className="mt-3 max-w-4xl text-sm leading-7 text-[#64748B]">
                    {report}
                </p>
            </div>
        </>

    )
}

export default Report