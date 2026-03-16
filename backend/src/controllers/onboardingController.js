const Employee = require("../models/employeeModel");
const Company = require("../models/companyModel");
const sendResponse = require("../utils/responseHandler");
const sendError = require("../utils/errorHandler");
const { getNextEmployeeId } = require("../utils/idGenerator");

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const buildSlug = (value) =>
    String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const parseDomain = (email) => {
    const atIndex = String(email || "").lastIndexOf("@");
    if (atIndex === -1) return "";
    return String(email || "").slice(atIndex + 1).toLowerCase().trim();
};

exports.getStarted = async (req, res) => {
    try {
        const companyName = String(req.body.companyName || "").trim();
        const companyEmail = normalizeEmail(req.body.companyEmail);

        if (!companyName || !companyEmail) {
            return sendError(res, "All fields are required", 400);
        }

        if (!companyEmail.includes("@")) {
            return sendError(res, "Invalid email format", 400);
        }

        const slug = buildSlug(companyName);
        if (!slug) {
            return sendError(res, "Invalid company name", 400);
        }

        const domain = parseDomain(companyEmail);
        if (!domain) {
            return sendError(res, "Invalid company email domain", 400);
        }

        const existingCompany = await Company.findOne({
            $or: [{ slug }, { domain }],
        });
        if (existingCompany) {
            return sendError(
                res,
                "Company already exists with this name or domain",
                409,
            );
        }

        const existingUser = await Employee.findOne({
            email: companyEmail,
        });
        if (existingUser) {
            return sendError(
                res,
                "An account already exists with this email",
                409,
            );
        }

        const company = await Company.create({
            name: companyName,
            slug,
            domain,
            adminEmail: companyEmail,
            contactEmail: companyEmail,
        });

        const employeeId = await getNextEmployeeId("Admin");

        const admin = await Employee.create({
            compnayId: company._id,
            employeeId,
            email: companyEmail,
            role: "Admin",
            isActive: true,
            isActivated: false,
        });

        const activationPath = `/activate?email=${encodeURIComponent(companyEmail)}`;

        sendResponse(
            res,
            "Company and admin created",
            {
                companyId: company._id,
                adminId: admin._id,
                adminEmail: admin.email,
                activationRequired: true,
                activationPath,
            },
            null,
            201,
        );
    } catch (error) {
        sendError(res, error.message);
    }
};
