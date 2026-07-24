public with sharing class PropertyController {

    @AuraEnabled(cacheable=true)
    public static List<Property__c> getProperties() {
        return [
            SELECT Id, Name, Street_Address__c, Price__c
            FROM Property__c
            ORDER BY Name ASC
        ];
    }

    @AuraEnabled(cacheable=true)
    public static List<Contact> getContacts() {
        return [
            SELECT Id, Name
            FROM Contact
            ORDER BY Name ASC
            LIMIT 200
        ];
    }

    @AuraEnabled
    public static Id createFavorite(Id propertyId, Id contactId) {
        // Prevent duplicate favorites for the same contact/property pair
        List<Favorite__c> existing = [
            SELECT Id FROM Favorite__c
            WHERE Property__c = :propertyId AND Contact__c = :contactId
            LIMIT 1
        ];
        if (!existing.isEmpty()) {
            return existing[0].Id;
        }

        Property__c prop = [SELECT Name FROM Property__c WHERE Id = :propertyId LIMIT 1];
        Contact con = [SELECT Name FROM Contact WHERE Id = :contactId LIMIT 1];

        Favorite__c fav = new Favorite__c(
            Property__c = propertyId,
            Contact__c = contactId,
            Name = prop.Name + ' - ' + con.Name
        );
        insert fav;
        return fav.Id;
    }

    @AuraEnabled
    public static Id createOffer(Id propertyId, Id contactId, Decimal offerAmount, Date targetCloseDate) {
        Offer__c offer = new Offer__c(
            Property__c = propertyId,
            Contact__c = contactId,
            Offer_Amount__c = offerAmount,
            Target_Close_Date__c = targetCloseDate
        );
        insert offer;
        return offer.Id;
    }
}