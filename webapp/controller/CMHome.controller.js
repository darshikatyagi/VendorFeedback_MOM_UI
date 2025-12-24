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
      debugger;

      this.sVcfNumber = oEvent.getParameter("arguments").evaluationID;

      let oAppModel = this.getView().getModel("appModel");

      // Initialize clean model states
      oAppModel.setProperty("/SelectedApprovers", []); // F4 selected emails
      oAppModel.setProperty("/Attachments", []);       // Files
      oAppModel.setProperty("/MoM", {});               // Minutes of Meeting

      this._loadVendorFeedbackHeader(this.sVcfNumber);
    },
    onCustomF4: function () {
      var that = this;

      if (!this.oCustomEmaillDialog) {
        sap.ui.core.Fragment.load({
          id: this.getView().getId(),
          name: "com.kpo.momui.kpovendorfeedbackmomui.fragment.CustomUserDialog",
          controller: this
        }).then(function (oDialog) {
          that.oCustomEmaillDialog = oDialog;
          that.getView().addDependent(that.oCustomEmaillDialog);

          // Initialize temporary model
          that._initTempModel();

          that.oCustomEmaillDialog.open();
        });
      } else {
        // Reset model before opening
        this._initTempModel();
        this.oCustomEmaillDialog.open();
      }
    },

    _initTempModel: function () {
      // Create or reset temporary model
      var oTempModel = new sap.ui.model.json.JSONModel({
        emails: [{
          email: "",
          isValid: false
        }],
        validEmails: 0
      });

      // Set model to dialog if it exists
      if (this.oCustomEmaillDialog) {
        this.oCustomEmaillDialog.setModel(oTempModel, "tempModel");
      }
    },

    onAddEmailRow: function (oEvent) {
      var oDialog = this.oCustomEmaillDialog;
      if (!oDialog) return;

      var oTempModel = oDialog.getModel("tempModel");
      var aEmails = oTempModel.getProperty("/emails") || [];

      aEmails.push({
        email: "",
        isValid: false
      });

      oTempModel.setProperty("/emails", aEmails);
      this._validateEmails();
    },

    onDeleteEmailRow: function (oEvent) {
      var oButton = oEvent.getSource();
      var oListItem = oButton.getParent().getParent();
      var oContext = oListItem.getBindingContext("tempModel");

      if (!oContext) return;

      var oDialog = this.oCustomEmaillDialog;
      var oTempModel = oDialog.getModel("tempModel");
      var aEmails = oTempModel.getProperty("/emails");

      var sPath = oContext.getPath();
      var iIndex = parseInt(sPath.split("/")[2], 10);

      if (!isNaN(iIndex) && iIndex >= 0 && iIndex < aEmails.length) {
        aEmails.splice(iIndex, 1);

        // Ensure at least one empty row remains
        if (aEmails.length === 0) {
          aEmails.push({
            email: "",
            isValid: false
          });
        }

        oTempModel.setProperty("/emails", aEmails);
        this._validateEmails();
      }
    },

    onEmailChange: function (oEvent) {
      this._validateEmails();
    },

    _validateEmails: function () {
      var oDialog = this.oCustomEmaillDialog;
      if (!oDialog) return;

      var oTempModel = oDialog.getModel("tempModel");
      var aEmails = oTempModel.getProperty("/emails") || [];
      var iValidCount = 0;

      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      for (var i = 0; i < aEmails.length; i++) {
        var oEmail = aEmails[i];
        var sEmail = oEmail.email ? oEmail.email.trim() : "";
        oEmail.isValid = emailRegex.test(sEmail) && sEmail !== "";
        if (oEmail.isValid) {
          iValidCount++;
        }
      }

      oTempModel.setProperty("/emails", aEmails);
      oTempModel.setProperty("/validEmails", iValidCount);
    },

    onAddToApprovers: function (oEvent) {
      var oDialog = this.oCustomEmaillDialog;
      if (!oDialog) return;

      var oTempModel = oDialog.getModel("tempModel");
      var aEmails = oTempModel.getProperty("/emails") || [];
      var oAppModel = this.getView().getModel("appModel");
      var aSelectedApprovers = oAppModel.getProperty("/SelectedApprovers") || [];

      var aValidEmails = [];

      // Collect valid emails
      for (var i = 0; i < aEmails.length; i++) {
        var oEmail = aEmails[i];
        if (oEmail.isValid && oEmail.email.trim() !== "") {
          aValidEmails.push(oEmail.email.trim());
        }
      }

      // Remove duplicates from valid emails (ES5 compatible)
      var uniqueEmails = [];
      for (var j = 0; j < aValidEmails.length; j++) {
        var sEmail = aValidEmails[j];
        if (uniqueEmails.indexOf(sEmail) === -1) {
          uniqueEmails.push(sEmail);
        }
      }

      // Add to approvers list (checking for duplicates)
      for (var k = 0; k < uniqueEmails.length; k++) {
        var sUniqueEmail = uniqueEmails[k];
        var bExists = false;

        for (var l = 0; l < aSelectedApprovers.length; l++) {
          if (aSelectedApprovers[l].email === sUniqueEmail) {
            bExists = true;
            break;
          }
        }

        if (!bExists) {
          aSelectedApprovers.push({
            email: sUniqueEmail,
            type: "Custom"
          });
        }
      }

      oAppModel.setProperty("/SelectedApprovers", aSelectedApprovers);
      oDialog.close();

      // Reset temporary input
      var oCustomInput = this.byId("customUserInput");
      if (oCustomInput) {
        oCustomInput.setValue("");
      }
    },

    onCancelCustomDialog: function (oEvent) {
      if (this.oCustomEmaillDialog) {
        this.oCustomEmaillDialog.close();
      }
    },

    onDeleteApprover: function (oEvent) {
      var oContext = oEvent.getSource().getBindingContext("appModel");
      if (!oContext) return;

      var oAppModel = this.getView().getModel("appModel");
      var aSelectedApprovers = oAppModel.getProperty("/SelectedApprovers") || [];

      var sPath = oContext.getPath();
      var iIndex = parseInt(sPath.split("/")[2], 10);

      if (!isNaN(iIndex) && iIndex >= 0 && iIndex < aSelectedApprovers.length) {
        aSelectedApprovers.splice(iIndex, 1);
        oAppModel.setProperty("/SelectedApprovers", aSelectedApprovers);
      }
    },

    _loadVendorFeedbackHeader: function (vcfNumber) {

      let oODataModel = this.getView().getModel();
      let oAppModel = this.getView().getModel("appModel");

      let aFilters = [
        new sap.ui.model.Filter("vcfNumber", sap.ui.model.FilterOperator.EQ, vcfNumber)
      ];

      oODataModel.read("/Vendor_feedback_contract_header", {
        filters: aFilters,
        urlParameters: {
          "$expand": "minutesofmeeting($expand=approvers,attachments)"
        },

        success: (oData) => {

          if (!oData?.results?.length) {
            MessageBox.warning("No Vendor Feedback Header found for VCF Number: " + vcfNumber);
            return;
          }

          let header = oData.results[0];
          let mom = header.minutesofmeeting?.results?.[0] || {};

          // ===== CONTRACT DETAILS =====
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

          // Store VCF
          oAppModel.setProperty("/VCFNumber", header.vcfNumber);


          // ===== LOAD APPROVERS FROM DB (EMAIL LIST) =====
          let aApprovers = (mom.approvers?.results || []).map(a => ({
            email: a.approverName
          }));

          // Save to model
          oAppModel.setProperty("/SelectedApprovers", aApprovers);

          // Show in input field
          this.getView().byId("approverInput").setValue(
            aApprovers.map(a => a.email).join(", ")
          );


          // ===== MEETING DATE =====
          oAppModel.setProperty("/MoM/meetingDate", mom.meetingDate ? new Date(mom.meetingDate) : null);


          // ===== ATTACHMENTS =====
          let attachments = (mom.attachments?.results || []).map(a => ({
            ...a,
            fileType: a.documentId.includes('pdf') ? 'PDF' : 'Other'
          }));

          oAppModel.setProperty("/Attachments", attachments);

        },

        error: (oError) => {
          console.error("Error reading Vendor Feedback Header", oError);
          MessageBox.error("Failed to load Vendor Feedback Header.");
        }
      });
    },
    onApproverF4: function () {
      if (!this.oApproverEmailDialog) {
        Fragment.load({
          id: this.getView().getId(),
          name: "com.kpo.momui.kpovendorfeedbackmomui.fragment.ApproverEmail",
          controller: this
        }).then(oDialog => {
          this.oApproverEmailDialog = oDialog;
          this.getView().addDependent(this.oApproverEmailDialog);

          // ⬅️ Fetch emails first
          this._loadApproverEmails().then(() => {
            this.oApproverEmailDialog.open();
          });
        });
      } else {
        this._loadApproverEmails().then(() => {
          this.oApproverEmailDialog.open();
        });
      }
    },
    closeApproverDialog: function () {
      this.oApproverEmailDialog.close();
    },

    _loadApproverEmails: function () {
      const oModel = this.getOwnerComponent().getModel(); // OData V2 model
      const oAppModel = this.getView().getModel("appModel");
      const sHdr = this.sVcfNumber;   // ensure header ID exists

      return new Promise((resolve, reject) => {

        oModel.callFunction("/getApproverEmails", {
          method: "GET",
          urlParameters: { hdr: sHdr },

          success: (oData) => {
            try {
              const emails = oData.results.map(e => ({
                E_mail: e.email
              }));

              // Set list in app model
              oAppModel.setProperty("/Approvers", emails);
              resolve();
            } catch (err) {
              MessageBox.error("Failed to process email list");
              reject(err);
            }
          },

          error: (err) => {
            MessageBox.error("Failed to load approver emails from backend");
            reject(err);
          }
        });

      });
    },
    onSelectApprover: function () {
      const oView = this.getView();
      const oAppModel = oView.getModel("appModel");

      // F4 Dialog Table
      const oTable = sap.ui.getCore().byId(oView.getId() + "--idApproverList");

      // Selected Contexts from dialog
      const aContexts = oTable.getSelectedContexts();

      if (!aContexts.length) {
        MessageToast.show("Please select at least one approver.");
        return;
      }

      // Extract selected emails
      const aSelected = aContexts.map(ctx => {
        return {
          email: ctx.getObject().E_mail
        };
      });

      // Save only selected approvers to main table (selectedApproverTable)
      oAppModel.setProperty("/SelectedApprovers", aSelected);

      // Show in input as comma-separated string
      oView.byId("approverInput").setValue(
        aSelected.map(a => a.email).join(", ")
      );

      // Close dialog
      this.oApproverEmailDialog.close();

      // 🎯 IMPORTANT: Clear selection inside F4 so next time nothing looks selected
      oTable.removeSelections(true);
    },





    onSubmit: function () {
      debugger;
      let oView = this.getView();
      let oAppModel = oView.getModel("appModel");
      let oODataModel = this.getView().getModel();
      let aAttachments = oAppModel.getProperty("/Attachments") || [];

      const oDate = oView.byId("idContradctDatePicker").getDateValue();
      if (!oDate) {
        MessageBox.error("Please select meeting date.");
        return;
      }

      // 🔥 Get Approvers selected from F4
      let aSelectedApprovers = oAppModel.getProperty("/SelectedApprovers") || [];

      if (!aSelectedApprovers.length) {
        MessageToast.show("Please select at least one approver.");
        return;
      }

      // 🔥 Prepare approvers for backend
      let aApprovers = aSelectedApprovers.map(o => ({
        approverName: o.email
      }));

      // Prepare attachment payload
      let aPayloadAttachments = aAttachments.map(oAttachment => ({
        vcfParentKey: this.sVcfNumber,
        momparent_ID: null,
        sectionID: "",
        contractId: this.sVcfNumber + "-MOM",
        documentId: oAttachment.documentId,
        documentName: oAttachment.documentName,
        version: "",
        folder: "",
        docStatus: "",
        operation: "",
        content: ""
      }));

      let oPayload = {
        meetingDate: oDate,
        approvers: aApprovers,
        attachments: aPayloadAttachments
      };

      let sPath = `/Vendor_feedback_contract_header('${this.sVcfNumber}')/minutesofmeeting`;

      oODataModel.create(sPath, oPayload, {
        success: (oData) => {
          if (aAttachments.length > 0) {
            this._CreateDocuments(aAttachments)
              .then(() => {
                MessageToast.show("MoM details saved successfully!");
                this.sendMoMEmail();
              })
              .catch(() => {
                MessageBox.error("MoM saved, but document upload failed.");
              });
          } else {
            MessageToast.show("MoM details saved successfully!");
            this.sendMoMEmail();
          }
        },

        error: (oError) => {
          MessageBox.error("Error saving MoM details");
          console.error("MoM Create Error:", oError);
        }
      });
    },




    _CreateDocuments: function (aAttachments) {
      debugger;

      if (!aAttachments || aAttachments.length === 0) {
        return Promise.resolve();
      }

      let oDataModel = this.getView().getModel();

      let aPromises = aAttachments.map(oAttachment => {
        let fileName = oAttachment.documentName;
        let fileType = oAttachment.documentId;

        if (!fileName) {
          console.error("Invalid attachment:", oAttachment);
          return Promise.resolve();
        }

        let fileExtension = "";
        if (fileName.includes(".")) {
          fileExtension = fileName.substring(fileName.lastIndexOf("."));
          fileName = fileName.substring(0, fileName.lastIndexOf("."));
        }

        let maxNameLength = 20 - fileExtension.length;
        let truncatedFileName = fileName.substring(0, maxNameLength) + fileExtension;
        let sContractId = this.sVcfNumber + "-MOM";

        let oData = {
          operation: "W",
          folder: "",
          documentId: fileType,
          documentName: truncatedFileName,
          contractId: sContractId,
          content: oAttachment.content
        };

        return new Promise((resolve, reject) => {
          oDataModel.create("/OpenTextDocumentSet", oData, {
            success: resolve,
            error: reject
          });
        });
      });

      return Promise.all(aPromises);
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
          documentName: oFile.name,
          documentId: oFile.type,
          content: sBase64
        });
        oModel.setProperty("/Attachments", aAttachments);
        oModel.updateBindings(true);
      };
      oReader.readAsDataURL(oFile);
    },
    onDownloadSelectedFiles: async function (oEvent) {
      debugger;
      let oModel = this.getView().getModel("appModel");
      let oData = oModel.getProperty("/MoM") || {};
      oData.readAttachments = oData.readAttachments || [];

      let sVcfNumber = this.sVcfNumber; // RouteMatched se set kiya tha

      let oFileData = oEvent.getSource().getBindingContext("appModel").getObject();

      // 🔽 Fix: documentName ko fileName treat karo
      let sFileName = oFileData.documentName;
      let sMimeType = oFileData.documentId; // MIME type (example: application/pdf, application/vnd.ms-excel)

      if (!oFileData || !sFileName) {
        MessageBox.error("File data not found.");
        return;
      }

      this.getView().setBusy(true);

      // 🔽 OpenText se document read karo
      await this._readMoMDocument(sVcfNumber, [oFileData]);

      if (!oData.readAttachments[0]?.content) {
        MessageBox.error("File content not found.");
        this.getView().setBusy(false);
        return;
      }

      // Base64 → Blob convert
      let sBase64Content = oData.readAttachments[0].content;
      let byteCharacters = atob(sBase64Content);
      let byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      let byteArray = new Uint8Array(byteNumbers);
      let blob = new Blob([byteArray], { type: sMimeType });

      // Browser download trigger
      let oLink = document.createElement("a");
      oLink.href = URL.createObjectURL(blob);
      oLink.download = sFileName;
      document.body.appendChild(oLink);
      oLink.click();
      document.body.removeChild(oLink);

      this.getView().setBusy(false);
    },
    _readMoMDocument: async function (sVcfNumber, aAttachments) {
      this.getView().setBusy(true);

      if (!aAttachments || aAttachments.length === 0) {
        this.getView().setBusy(false);
        return;
      }

      let oDataModel = this.getView().getModel();
      let that = this;

      let aPromises = aAttachments.map(oAttachment => {
        return new Promise((resolve, reject) => {
          // Restore original fileName
          let sOriginalFileName = oAttachment.documentName;

          // Prepare payload for OpenText read
          let oData = {
            operation: "R",                   // Read mode
            documentId: oAttachment.docID,    // 🔽 Backend unique docID (GUID)
            documentName: oAttachment.documentName,
            contractId: sVcfNumber + "-MOM",  // MOM contract reference
            version: oAttachment.version || "",
            content: "",
            folder: this.openTextFolderId
          };

          oDataModel.create("/OpenTextDocumentSet", oData, {
            success: function (oResponseData) {
              oResponseData.fileName = sOriginalFileName;
              resolve(oResponseData);
            },
            error: function (oError) {
              MessageBox.error("Error while reading documents");
              reject(oError);
            }
          });
        });
      });

      try {
        const results = await Promise.all(aPromises);
        let oAppModel = that.getView().getModel("appModel");
        let oMoM = oAppModel.getProperty("/MoM") || {};
        oMoM.readAttachments = results;
        oAppModel.setProperty("/MoM", oMoM);
        oAppModel.updateBindings(true);
      } catch (error) {
        console.error("Read MOM attachments error:", error);
      }

      this.getView().setBusy(false);
    },
    onDeleteSelectedFiles: function (oEvent) {
      let oModel = this.getView().getModel("appModel");
      let oMoM = oModel.getProperty("/MoM") || {};
      oMoM.readAttachments = oMoM.readAttachments || [];

      let sVcfNumber = this.sVcfNumber; // RouteMatched se set hua tha
      let oFileData = oEvent.getSource().getBindingContext("appModel").getObject();

      if (!oFileData || !oFileData.docID) {
        MessageBox.error("File data not found.");
        return;
      }

      // Confirm before deleting
      MessageBox.confirm("Are you sure you want to delete this file?", {
        actions: [MessageBox.Action.YES, MessageBox.Action.NO],
        onClose: async function (sAction) {
          if (sAction !== MessageBox.Action.YES) {
            return;
          }

          this.getView().setBusy(true);

          let aAttachmentsToDelete = [{
            docID: oFileData.docID,
            momparent_ID: oFileData.momparent_ID,
            documentName: oFileData.documentName,
            version: oFileData.version
          }];

          try {
            // Step 1: Delete from DB
            await this._deleteMoMAttachmentsFromDB(aAttachmentsToDelete);

            // Step 2: Delete from OpenText
            await this._deleteMoMAttachmentsFromOpenText(aAttachmentsToDelete, sVcfNumber);

            let aUpdatedAttachments = oMoM.readAttachments.filter(item => item.docID !== oFileData.docID);
            oMoM.readAttachments = aUpdatedAttachments;
            oModel.setProperty("/MoM", oMoM);
            oModel.updateBindings(true);

            MessageBox.success("File deleted successfully.");
          } catch (error) {
            MessageBox.error("Error while deleting file. Please try again.");
          }

          this.getView().setBusy(false);
        }.bind(this)
      });
    },

    _deleteMoMAttachmentsFromDB: function (aAttachments) {
      let oModel = this.getView().getModel();

      let aDeletePromises = aAttachments.map(attachment => {
        return new Promise((resolve, reject) => {
          let sPath = `/Attachments(momparent_ID='${encodeURIComponent(attachment.momparent_ID)}',docID='${attachment.docID}')`;

          oModel.remove(sPath, {
            refreshAfterChange: true,
            success: function () {
              resolve();
            },
            error: function (oError) {
              reject(oError);
            }
          });
        });
      });

      return Promise.all(aDeletePromises);
    },

    _deleteMoMAttachmentsFromOpenText: function (aAttachments, sVcfNumber) {
      let oModel = this.getView().getModel();

      let aDeletePromises = aAttachments.map(attachment => {
        return new Promise((resolve, reject) => {
          let fileName = attachment.documentName;
          let fileExtension = "";

          if (fileName.lastIndexOf(".") !== -1) {
            fileExtension = fileName.substring(fileName.lastIndexOf("."));
            fileName = fileName.substring(0, fileName.lastIndexOf("."));
          }

          let maxNameLength = 20 - fileExtension.length;
          let truncatedFileName = fileName.substring(0, maxNameLength) + fileExtension;

          let oData = {
            operation: "D",
            folder: this.openTextFolderId,
            documentName: truncatedFileName,
            contractId: sVcfNumber + "-MOM",
            version: attachment.version,
            content: ""
          };

          oModel.create("/OpenTextDocumentSet", oData, {
            success: function () {
              resolve();
            },
            error: function (oError) {
              reject(oError);
            }
          });
        });
      });

      return Promise.all(aDeletePromises);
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
    },
    onCancel: function () {
      this.getOwnerComponent().getRouter().navTo("RouteOverviewListPage")
    }

  });
});
