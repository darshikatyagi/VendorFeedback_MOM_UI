sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/Fragment",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/m/MessageBox"
], (Controller, Fragment, JSONModel, MessageToast, MessageBox) => {
  "use strict";

  return Controller.extend("com.kpo.momui.kpovendorfeedbackmomui.controller.CMHome", {

    onInit() {
      this.getOwnerComponent().getRouter()
        .getRoute("RouteMoMHome")
        .attachPatternMatched(this._onRouteMatched, this);
    },

    _onRouteMatched: function (oEvent) {
      debugger
      // let vcfNumber = "12345"
      this.sVcfNumber = oEvent.getParameter("arguments").evaluationID;
      let oAppModel = this.getView().getModel("appModel");
      // Approvers init
      let Approvers = [
        { "Approvers": "Contract Engineer - Ivanov Ivan Ivanovich" },
        { "Approvers": "Expeditor  - Ivanov Ivan Ivanovich" },
        { "Approvers": "LC - Ivanov Ivan Ivanovich" },
        { "Approvers": "CDSR - Ivanov Ivan Ivanovich" },
        { "Approvers": "C&P - Ivanov Ivan Ivanovich" },
        { "Approvers": "VM - Ivanov Ivan Ivanovich" },
        { "Approvers": "Legal - Ivanov Ivan Ivanovich" },
        { "Approvers": "User Department - Ivanov Ivan Ivanovich " }
      ];
      oAppModel.setProperty("/Approvers", Approvers);
      oAppModel.setProperty("/Attachments", []);
       this._loadVendorFeedbackHeader(this.sVcfNumber);
    },
    _loadVendorFeedbackHeader: function (vcfNumber) {
    let oODataModel = this.getView().getModel(); // default OData model
    let oAppModel = this.getView().getModel("appModel");

    // Build filter
    let aFilters = [
        new sap.ui.model.Filter("vcfNumber", sap.ui.model.FilterOperator.EQ, vcfNumber)
    ];

    // Read Vendor_feedback_contract_header table
    oODataModel.read("/Vendor_feedback_contract_header", {
        filters: aFilters,
        success: function (oData) {
            if (oData && oData.results && oData.results.length > 0) {
                let header = oData.results[0];

                // Map fields to appModel
                oAppModel.setProperty("/ContractDetails", {
                    contractorName: header.contractorName || "",
                    contractorNumber: header.contractorNumber || "",
                    contractNumber: header.contractNumber || "",
                    InitiationReason: header.InitiationReason || "",
                    contractName: header.contractName || "",
                    contractStart: header.contractStart || "",
                    contractEnd: header.contractEnd || "",
                    contractOwner: header.contractOwner || "",
                    dateOfReport: header.dateOfReport || "",
                    contractCloseOut: header.contractCloseOut || false,
                    status: header.status || ""
                });

                // Optional: populate VCF Number field
                oAppModel.setProperty("/VCFNumber", header.vcfNumber);
            } else {
                MessageBox.warning("No Vendor Feedback Header found for VCF Number: " + vcfNumber);
            }
        },
        error: function (oError) {
            console.error("Error reading Vendor Feedback Header", oError);
            MessageBox.error("Failed to load Vendor Feedback Header.");
        }
    });
},

    onSubmit: function () {
      debugger;
      let oView = this.getView();
      let oAppModel = oView.getModel("appModel");
      let oODataModel = this.getView().getModel(); // OData model
      let oTable = oView.byId("Table1");
      let aAttachments = oAppModel.getProperty("/Attachments") || [];

      const oDate = oView.byId("idContradctDatePicker").getDateValue();
      if (!oDate) {
        MessageBox.error("Please select meeting date.");
        return;
      }

      let aSelectedItems = oTable.getSelectedItems();
      if (!aSelectedItems.length) {
        MessageToast.show("Please select at least one approver.");
        return;
      }

      // Prepare approvers array
      let aApprovers = aSelectedItems.map(oItem => ({
        approverName: oItem.getBindingContext("appModel").getObject().Approvers
      }));

      // Prepare attachments array (metadata only for DB)
      let aPayloadAttachments = aAttachments.map(oAttachment => ({
        sectionID: "",
        contractId: "",
        documentId: oAttachment.fileType,
        documentName: oAttachment.fileName,
        version: "",
        folder: "",
        docStatus: "",
        content: "" // DB me empty, content sirf OpenText ke liye jayega
      }));

      // Final payload with composition
      let oPayload = {
        meetingDate: oDate,
        parentVcf_vcfNumber: this.sVcfNumber,
        approvers: aApprovers,
        attachments: aPayloadAttachments
      };

      // Step 1: Save MoM Header + attachments in DB
      oODataModel.create("/MoM_Header", oPayload, {
        success: (oData, oResponse) => {
          MessageToast.show("MoM details saved successfully!");

          // Step 2: Call OpenText to save physical documents
          if (aAttachments.length > 0) {
            this._CreateDocuments(aAttachments);
          }

          // Step 3: Trigger email
          this.sendMoMEmail();
        },
        error: (oError) => {
          MessageBox.error("Error saving MoM details");
          console.error("MoM_Header Create Error:", oError);
        }
      });
    },

    _CreateDocuments: function (aAttachments) {
      debugger
      if (!aAttachments || aAttachments.length === 0) {
        return;
      }


      let oDataModel = this.getView().getModel();
      let that = this;

      let aPromises = aAttachments.map(oAttachment => {
        let fileName = oAttachment.fileName;
        let fileExtension = "";

        // Extract file extension if present
        if (fileName.lastIndexOf(".") !== -1) {
          fileExtension = fileName.substring(fileName.lastIndexOf("."));
          fileName = fileName.substring(0, fileName.lastIndexOf("."));
        }

        // Limit the file name to ensure total length (including extension) does not exceed 20 characters
        let maxNameLength = 20 - fileExtension.length;
        let truncatedFileName = fileName.substring(0, maxNameLength) + fileExtension;

        let oData = {
          operation: "W",
          folder: "",
          documentId: oAttachment.fileType,
          documentName: truncatedFileName,
          contractId: "25VF000009-MOM",
          content: oAttachment.content
        };

        return new Promise(function (resolve, reject) {
          oDataModel.create("/OpenTextDocumentSet", oData, {
            success: function (oData) {
              resolve(oData);
            },
            error: function (oError) {
              MessageBox.error("Error while submitting documents");
              reject(oError);
            }
          });
        });
      });

      // Handle all attachment creation calls asynchronously
      Promise.all(aPromises)
        .then(() => {
        })
        .catch(() => {
        });
    },



    sendMoMEmail: function () {
      let oODataModel = this.getView().getModel();
      let oEmailPayload = {
        to: "shobhittyagimit@gmail.com, pratham.kumar3008@gmail.com",
        subject: "New MOM",
        templetType: "MoMEmail"
      };
      oODataModel.callFunction("/sendFeedbackEmail", {
        method: "POST",
        urlParameters: oEmailPayload,
        success: () => MessageToast.show("Email sent successfully!"),
        error: (err) => {
          MessageBox.error("Error sending email");
          console.error("sendFeedbackEmail Error:", err);
        }
      });
    },

    onAttachmentUpload: function (oEvent) {
      let oFiles = oEvent.getParameter("files");
      if (!oFiles || oFiles.length === 0) return;

      let oFile = oFiles[0];
      let oModel = this.getView().getModel("appModel");
      let oReader = new FileReader();

      oReader.onload = function (e) {
        let sBase64 = e.target.result.split(",")[1];
        let aAttachments = oModel.getProperty("/Attachments") || [];
        aAttachments.push({
          fileName: oFile.name,
          fileType: oFile.type,
          content: sBase64
        });
        oModel.setProperty("/Attachments", aAttachments);
        oModel.updateBindings(true);
      };
      oReader.readAsDataURL(oFile);
    },
    onUploadMom: function () {
      if (!this.oAttachmentF4Dialog) {
        Fragment.load({
          id: this.getView().getId(),
          name: "com.kpo.momui.kpovendorfeedbackmomui.fragment.AttachmentTable",
          controller: this
        }).then(oDialog => {
          this.oAttachmentF4Dialog = oDialog;
          this.getView().addDependent(this.oAttachmentF4Dialog);
          this.oAttachmentF4Dialog.open();
        });
      } else {
        this.oAttachmentF4Dialog.open();
      }
    },
    onCloseAttachmentDialog: function () {
      if (this.oAttachmentF4Dialog) this.oAttachmentF4Dialog.close();
    }

  });
});
