import { LightningElement, wire, track } from 'lwc';
import getProperties from '@salesforce/apex/PropertyController.getProperties';
import getContacts from '@salesforce/apex/PropertyController.getContacts';
import createFavorite from '@salesforce/apex/PropertyController.createFavorite';
import createOffer from '@salesforce/apex/PropertyController.createOffer';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class PropertyBrowser extends LightningElement {
    @track properties = [];
    @track contactOptions = [];
    selectedContactId;

    // Which property currently has its offer form open
    activeOfferPropertyId;
    offerAmount;
    targetCloseDate;

    @wire(getProperties)
    wiredProperties({ data, error }) {
        if (data) {
            this.properties = data.map((p) => ({
                ...p,
                isOfferOpen: false
            }));
        } else if (error) {
            this.showToast('Error loading properties', this.reduceError(error), 'error');
        }
    }

    @wire(getContacts)
    wiredContacts({ data, error }) {
        if (data) {
            this.contactOptions = data.map((c) => ({
                label: c.Name,
                value: c.Id
            }));
        } else if (error) {
            this.showToast('Error loading contacts', this.reduceError(error), 'error');
        }
    }

    handleContactChange(event) {
        this.selectedContactId = event.detail.value;
    }

    get isContactSelected() {
        return !!this.selectedContactId;
    }

    handleFavorite(event) {
        if (!this.selectedContactId) {
            this.showToast('Select a contact first', 'Choose who you\'re acting on behalf of.', 'warning');
            return;
        }
        const propertyId = event.target.dataset.id;

        createFavorite({ propertyId, contactId: this.selectedContactId })
            .then(() => {
                this.showToast('Saved', 'Property added to favorites.', 'success');
            })
            .catch((error) => {
                this.showToast('Error saving favorite', this.reduceError(error), 'error');
            });
    }

    toggleOfferForm(event) {
        const propertyId = event.target.dataset.id;
        this.properties = this.properties.map((p) => {
            if (p.Id === propertyId) {
                return { ...p, isOfferOpen: !p.isOfferOpen };
            }
            return { ...p, isOfferOpen: false };
        });
    }

    handleAmountChange(event) {
        this.offerAmount = event.target.value;
    }

    handleDateChange(event) {
        this.targetCloseDate = event.target.value;
    }

    submitOffer(event) {
        if (!this.selectedContactId) {
            this.showToast('Select a contact first', 'Choose who you\'re acting on behalf of.', 'warning');
            return;
        }
        const propertyId = event.target.dataset.id;

        createOffer({
            propertyId,
            contactId: this.selectedContactId,
            offerAmount: this.offerAmount,
            targetCloseDate: this.targetCloseDate
        })
            .then(() => {
                this.showToast('Offer submitted', 'The offer has been recorded.', 'success');
                this.properties = this.properties.map((p) =>
                    p.Id === propertyId ? { ...p, isOfferOpen: false } : p
                );
                this.offerAmount = undefined;
                this.targetCloseDate = undefined;
            })
            .catch((error) => {
                this.showToast('Error submitting offer', this.reduceError(error), 'error');
            });
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }

    reduceError(error) {
        if (error?.body?.message) {
            return error.body.message;
        }
        return 'Unknown error';
    }
}